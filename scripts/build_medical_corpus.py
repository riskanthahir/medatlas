#!/usr/bin/env python3
"""Build a local, attributed medical-reference corpus for MedAtlas.

Sources: current MedlinePlus health-topic XML (NLM), NIH MedQuAD (CC BY 4.0,
Ben Abacha & Demner-Fushman 2019), and Wikipedia text (CC BY-SA). The three
copyright-restricted MedQuAD collections are intentionally excluded.

This is an extractive index, NOT a clinical validation service. Matches are
conservative and every record retains its original source URL and licence.
Usage: python3 scripts/build_medical_corpus.py
"""
from __future__ import annotations
import concurrent.futures
import html
from html.parser import HTMLParser
import io
import json
import re
import threading
import time
import unicodedata
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/data/open-medical-corpus.json'
UA = 'MedAtlasStudy/1.0 (medical educational source index; contact: support@medatlas.app)'
WIKI = 'https://en.wikipedia.org/w/api.php'
lock = threading.Lock()
next_time = 0.0


def get(url: str, wiki: bool = False) -> bytes:
    global next_time
    for attempt in range(3):
        if wiki:
            with lock:
                now = time.monotonic()
                delay = max(0, next_time - now)
                next_time = max(now, next_time) + 0.38  # below Wikimedia's 200/min anonymous bot limit
            if delay:
                time.sleep(delay)
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json, application/xml, text/html, */*'})
            with urllib.request.urlopen(req, timeout=35) as resp:
                return resp.read()
        except Exception as err:
            if attempt == 2:
                print('WARN:', str(err)[:100], url[:110], flush=True)
                return b''
            time.sleep(1.5 * (attempt + 1))
    return b''


def request_wiki(params: dict) -> dict:
    p = {'format': 'json', 'formatversion': '2', **params}
    raw = get(WIKI + '?' + urllib.parse.urlencode(p), wiki=True)
    try:
        return json.loads(raw) if raw else {}
    except Exception:
        return {}


def catalog_titles() -> list[str]:
    data = (ROOT / 'src/lib/catalog.ts').read_text()
    chapters = []
    for line in data.splitlines():
        line = line.strip().rstrip(',')
        if line.startswith('"') and line.endswith('"') and '::' in line:
            try:
                chapters.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    result = []
    for chapter in chapters:
        result.extend(t.strip() for t in chapter.split('::', 1)[1].split('|') if t.strip())
    return list(dict.fromkeys(result))


def norm(s: str) -> str:
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = s.replace('haem', 'hem').replace('oest', 'est').replace('paed', 'ped').replace('leukemia', 'leukaemia')
    s = re.sub(r'[^a-z0-9]+', ' ', s).strip()
    return re.sub(r'\s+', ' ', s)


def candidates(t: str) -> list[str]:
    vals = [t]
    if ':' in t:
        vals.append(t.split(':', 1)[0].strip())
    if '(' in t:
        vals.append(re.sub(r'\([^)]*\)', '', t).strip(' :,-'))
        first = t.split(':', 1)[0]
        vals.append(re.sub(r'\([^)]*\)', '', first).strip(' :,-'))
    vals.append(re.sub(r'\b(overview|basics|fundamentals|principles|classification|in children|in older adults)\b', '', t, flags=re.I).strip(' :,-'))
    return list(dict.fromkeys(v.strip() for v in vals if len(v.strip()) >= 4))


class SummaryParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.items = []; self.buf = []; self.kind = None
    def handle_starttag(self, tag, attrs):
        if tag in ('p', 'li', 'h2', 'h3', 'h4'):
            self.flush(); self.kind = tag
    def handle_endtag(self, tag):
        if tag == self.kind:
            self.flush(); self.kind = None
    def handle_data(self, data):
        if self.kind:
            self.buf.append(data)
    def flush(self):
        v = re.sub(r'\s+', ' ', ' '.join(self.buf)).strip()
        if v: self.items.append((self.kind, html.unescape(v)))
        self.buf = []


def medline() -> dict[str, list[dict]]:
    index = {}
    page = get('https://medlineplus.gov/xml.html').decode('utf-8', 'ignore')
    found = re.findall(r'mplus_topics_compressed_(\d{4}-\d\d-\d\d)\.zip', page)
    if not found: return index
    version = max(found)
    zbytes = get('https://medlineplus.gov/xml/mplus_topics_compressed_' + version + '.zip')
    with zipfile.ZipFile(io.BytesIO(zbytes)) as z:
        xml_name = next(x for x in z.namelist() if x.endswith('.xml'))
        root = ET.fromstring(z.read(xml_name))
    for node in root.findall('health-topic'):
        if node.get('language') != 'English': continue
        name = node.get('title', '')
        summary = node.findtext('full-summary') or ''
        parser = SummaryParser(); parser.feed(summary); parser.flush()
        sections = []; current = {'heading': 'Overview', 'paragraphs': []}
        for kind, text in parser.items:
            if kind in ('h2', 'h3', 'h4'):
                if current['paragraphs']: sections.append(current)
                current = {'heading': text, 'paragraphs': []}
            elif text and len(text) > 30:
                current['paragraphs'].append(text[:1400])
        if current['paragraphs']: sections.append(current)
        if not sections: continue
        rec = {'source': 'MedlinePlus · U.S. National Library of Medicine', 'title': name,
               'url': node.get('url', ''), 'license': 'Public domain health-topic summary',
               'version': version, 'sections': sections[:8], 'kind': 'medlineplus'}
        aliases = [name] + [a.text or '' for a in node.findall('also-called')]
        aliases += [a.text or '' for a in node.findall('see-reference')]
        for alias in aliases:
            k = norm(alias)
            if k: index.setdefault(k, []).append(rec)
    print('MedlinePlus indexed terms:', len(index), 'snapshot:', version, flush=True)
    return index


def medquad() -> dict[str, list[dict]]:
    index = {}
    raw = get('https://codeload.github.com/abachaa/MedQuAD/zip/refs/heads/master')
    if not raw: return index
    count = 0
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        for path in z.namelist():
            # Only permitted datasets with retained answers. The 3 restricted collections are excluded.
            if not path.endswith('.xml') or any(x in path for x in ('10_MPlus_ADAM', '11_MPlusDrugs', '12_MPlusHerbs')): continue
            try:
                doc = ET.fromstring(z.read(path))
            except (ET.ParseError, ValueError): continue
            focus = (doc.findtext('Focus') or '').strip()
            if not focus: continue
            sections = []
            for pair in doc.findall('.//QAPair'):
                question = pair.find('Question'); answer = pair.find('Answer')
                if question is None or answer is None: continue
                typ = (question.get('qtype') or '').strip().lower()
                if typ in ('research', 'clinical trials', 'support groups', 'references', 'outlook', 'prognosis'):
                    continue
                value = re.sub(r'\s+', ' ', ' '.join(answer.itertext())).strip()
                value = html.unescape(value)
                if len(value) < 75: continue
                label = {'information':'Overview', 'causes':'Causes and mechanism', 'symptoms':'Clinical features',
                         'exams and tests':'Diagnosis and investigations', 'diagnosis':'Diagnosis',
                         'treatment':'Treatment (historical source)', 'inheritance':'Inheritance',
                         'prevention':'Prevention', 'frequency':'Epidemiology',
                         'susceptibility':'Risk factors', 'complications':'Complications'}.get(typ, '')
                if not label: continue
                sections.append({'heading': label, 'paragraphs': [value[:1700]]})
            if not sections: continue
            source = doc.get('source', 'NIH')
            rec = {'source': f'NIH {source} · MedQuAD', 'title': focus,
                   'url': (doc.get('url') or '').replace('http://', 'https://', 1),
                   'license': 'CC BY 4.0 · MedQuAD (Ben Abacha & Demner-Fushman, 2019)',
                   'version': '2019 archival dataset', 'sections': sections[:9], 'kind': 'medquad'}
            if not rec['url']: continue
            keys = [focus] + [x.text or '' for x in doc.findall('.//Synonym')]
            for key in keys:
                k = norm(key)
                if k: index.setdefault(k, []).append(rec)
            count += 1
    print('MedQuAD indexed records:', count, flush=True)
    return index


def batch(seq, n):
    for i in range(0, len(seq), n): yield seq[i:i+n]


def wiki_exact(all_names: list[str]) -> dict[str, str]:
    resolved = {}
    for chunk in batch(all_names, 20):
        data = request_wiki({'action':'query','prop':'extracts','exintro':'1','explaintext':'1',
                             'exlimit':'20','redirects':'1','titles':'|'.join(chunk)})
        q = data.get('query', {})
        aliases = {norm(x['from']): norm(x['to']) for x in q.get('normalized', []) + q.get('redirects', [])}
        pages = {norm(p.get('title','')): p for p in q.get('pages', []) if 'missing' not in p and p.get('extract') and 'may refer to:' not in p.get('extract','').lower()[:120]}
        for name in chunk:
            key = norm(name)
            for _ in range(5):
                if key not in aliases: break
                key = aliases[key]
            if key in pages: resolved[norm(name)] = pages[key]['title']
    print('Wikipedia exact/redirect matches:', len(resolved), 'of', len(all_names), flush=True)
    return resolved


STOP = set('a an the and or for of in to with by on from vs versus types type classification overview management diagnosis clinical treatment introduction general mechanisms mechanism basis physiological physiological function physiology anatomy'.split())

def words(s):
    return {w for w in norm(s).split() if w not in STOP and len(w) > 2}


def search_one(title):
    # Search for non-exact titles and accept only strong lexical matches.
    query = candidates(title)[-1]
    d = request_wiki({'action':'query', 'list':'search', 'srsearch': query, 'srlimit':'5'})
    terms = words(query)
    if not terms: return None
    best = None
    for row in d.get('query', {}).get('search', []):
        name = row.get('title', '')
        found = words(name)
        if not found: continue
        shared = len(terms & found)
        if not shared: continue
        recall = shared / len(terms)
        precision = shared / len(found)
        score = 2 * recall * precision / (recall + precision)
        # No short 1-word matches to overly broad, unrelated articles.
        if score >= 0.76 and (len(terms) > 1 or len(found) == 1):
            if best is None or score > best[0]: best = (score, name)
    return best[1] if best else None


def wiki_full(title):
    d = request_wiki({'action':'query','prop':'extracts','titles':title,'redirects':'1',
                      'explaintext':'1','exsectionformat':'wiki','exlimit':'1'})
    pages = d.get('query', {}).get('pages', [])
    if not pages: return None
    p = pages[0]; body = p.get('extract', '')
    if len(body) < 220 or 'may refer to:' in body[:150].lower(): return None
    chunks = re.split(r'\n\s*(={2,4})\s*(.*?)\s*\1\s*\n', body)
    sections = []
    if chunks:
        sections.append({'heading': 'Overview', 'paragraphs': [x.strip() for x in chunks[0].split('\n') if len(x.strip()) > 65][:5]})
    for i in range(1, len(chunks), 3):
        if i + 2 >= len(chunks): break
        heading, text = chunks[i+1].strip(), chunks[i+2].strip()
        if re.search(r'^(references|external links|further reading|see also|bibliography|history|etymology|notes|sources|society|research|additional images|gallery|other animals|popular culture)', heading, re.I):
            continue
        paragraphs = []
        for paragraph in re.split(r'\n+', text):
            paragraph = re.sub(r'\s+', ' ', paragraph).strip()
            if len(paragraph) >= 65 and not re.fullmatch(r'[\W\d]+', paragraph):
                paragraphs.append(paragraph[:1800])
        if paragraphs: sections.append({'heading': heading[:100], 'paragraphs': paragraphs[:3]})
        if len(sections) >= 10: break
    sections = [s for s in sections if s['paragraphs']]
    if not sections: return None
    actual = p.get('title', title)
    return {'source':'Wikipedia contributors · background reference', 'title':actual,
            'url':'https://en.wikipedia.org/wiki/' + urllib.parse.quote(actual.replace(' ', '_')),
            'license':'CC BY-SA 4.0 · Wikipedia contributors', 'version':'Retrieved at development time',
            'sections':sections, 'kind':'wikipedia'}


def main():
    titles = catalog_titles()
    print('Unique topic titles:', len(titles), flush=True)
    ml = medline(); mq = medquad()
    matched = {}
    for title in titles:
        for name in candidates(title):
            key = norm(name)
            items = []
            if key in ml: items.append(ml[key][0])
            if key in mq:
                # Prefer a multi-section government article.
                items.append(max(mq[key], key=lambda r: len(r['sections'])))
            if items:
                matched[title] = items[:2]; break
    print('NIH topic matches:', len(matched), flush=True)

    # Direct title resolution in batches; these produce very few false positives.
    lookup = list(dict.fromkeys(c for title in titles for c in candidates(title)))
    resolved = wiki_exact(lookup)
    selected = {}
    for title in titles:
        for term in candidates(title):
            if norm(term) in resolved:
                selected[title] = resolved[norm(term)]; break

    missing = [t for t in titles if t not in selected and t not in matched]
    print('Strict search needed for:', len(missing), flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for title, found in zip(missing, pool.map(search_one, missing)):
            if found: selected[title] = found
    print('Total Wikipedia title matches:', len(selected), flush=True)

    # Full articles, deduplicated. Limit to 10 substantive sections per article.
    names = list(dict.fromkeys(selected.values()))
    print('Downloading unique article extracts:', len(names), flush=True)
    full = {}
    def fetch_article(name):
        return name, wiki_full(name)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for i, (name, rec) in enumerate(pool.map(fetch_article, names), 1):
            if rec: full[name] = rec
            if i % 100 == 0: print('Fetched', i, '/', len(names), flush=True)

    corpus = {}
    for title in titles:
        sources = []
        if title in matched: sources.extend(matched[title])
        rec = full.get(selected.get(title, ''))
        # Include one referenced encyclopaedia article to support foundational coverage.
        if rec: sources.append(rec)
        if sources: corpus[title] = {'sources': sources[:3]}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({'generated':'2026-11', 'records':corpus}, ensure_ascii=False, separators=(',', ':')))
    print('Saved:', OUT, 'records:', len(corpus), '/', len(titles), 'bytes:', OUT.stat().st_size, flush=True)
    missing = [t for t in titles if t not in corpus]
    print('Unmatched examples:', ' | '.join(missing[:30]), flush=True)

if __name__ == '__main__': main()
