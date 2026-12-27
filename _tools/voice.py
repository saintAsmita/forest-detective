"""Local Cherry narration. Dry run by default. No browser or site credentials."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path.home() / '.cache' / 'forest-detective' / 'cherry-v1'
API = '/api/v1/services/aigc/multimodal-generation/generation'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def atomic(path, data, private=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        f.write(data)
    os.chmod(f.name, 0o600 if private else 0o644)
    os.replace(f.name, path)


def node(*args):
    env = {k: v for k, v in os.environ.items() if k != 'DASHSCOPE_API_KEY'}
    return subprocess.check_output(['node', *args], cwd=ROOT, env=env)


def plan():
    return json.loads(node('-e', """const m=require('./_tools/check-math.cjs');
      const stats=m.test();console.log(JSON.stringify({stats,missing:m.pending,clips:m.clips}))"""))


def spoken(text):
    return re.sub(r'\s*。\s*。\s*', '。', text.replace('→', '。')).strip()


def cached(text):
    return CACHE / (digest(spoken(text).encode()) + '.mp3')


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch_audio(text, key, host):
    # Never send authentication to the temporary audio URL.
    opener = build_opener(NoRedirect())
    payload = dict(model='qwen3-tts-flash',
                   input=dict(text=spoken(text), voice='Cherry', language_type='Chinese'))
    req = Request('https://' + host + API, data=json.dumps(payload).encode(),
                  headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    # Only retry an explicit rate rejection. A timeout can represent a
    # completed billable request, so it is not retried automatically.
    for attempt in range(4):
        try:
            with opener.open(req, timeout=90) as response:
                value = json.load(response)
            break
        except HTTPError as error:
            if error.code != 429 or attempt == 3:
                raise
            time.sleep(2 ** (attempt + 1))
    parts = urlsplit(value['output']['audio']['url'])
    if (not parts.hostname or not parts.hostname.endswith('.aliyuncs.com')
            or parts.username or parts.password or parts.port or parts.scheme not in ('http', 'https')):
        raise ValueError('Unexpected audio host')
    url = urlunsplit(('https', parts.hostname, parts.path, parts.query, ''))
    for attempt in range(3):
        try:
            with opener.open(url, timeout=60) as response:
                data = response.read(16000000)
            if len(data) > 44 and data.startswith(b'RIFF') and data[8:12] == b'WAVE':
                return data
        except (URLError, TimeoutError):
            if attempt == 2:
                raise
        time.sleep(2)
    raise ValueError('Invalid audio')


def encode(wav):
    # WAV streams sometimes arrive with an unfinished header. The decoder
    # reads all available samples. Each packed clip stays an independent MP3.
    env = {k: v for k, v in os.environ.items() if k != 'DASHSCOPE_API_KEY'}
    def ff(data, args):
        result = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', 'pipe:0',
                                 *args, 'pipe:1'], input=data, capture_output=True, check=True, env=env)
        return result.stdout
    mp3 = ff(wav, ['-vn', '-af', 'loudnorm=I=-18:LRA=7:TP=-2', '-ar', '24000',
                   '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', '-write_xing', '0',
                   '-id3v2_version', '0', '-f', 'mp3'])
    decoded = ff(mp3, ['-f', 's16le', '-ar', '24000', '-ac', '1'])
    if len(decoded) < 7200 or max(memoryview(decoded).cast('h'), default=0) < 100:
        raise ValueError('Empty or silent recording')
    return mp3


def pack(info):
    directory = ROOT / 'assets' / 'audio' / 'partner'
    idx = dict(info['clips'])
    precache = ROOT / 'precache.js'
    assets = set(json.loads(precache.read_text().split('FOREST_ASSETS=')[1].strip().rstrip(';')))
    current = bytearray()
    entries = []

    def flush():
        if not current:
            return
        data = bytes(current)
        name = 'cherry-' + digest(data)[:16] + '.bin'
        atomic(directory / name, data)
        assets.add('./assets/audio/partner/' + name)
        for text, start, size in entries:
            idx[text] = [name, start, size]
        current.clear()
        entries.clear()

    for text in info['missing']:
        data = cached(text).read_bytes()
        if current and len(current) + len(data) > 320000:
            flush()
        entries.append((text, len(current), len(data)))
        current.extend(data)
    flush()
    index = ROOT / 'partner-clips.js'
    header = index.read_text().split('Object.freeze(')[0]
    rows = [json.dumps(text, ensure_ascii=False) + ':' + json.dumps(record, separators=(',', ':'))
            for text, record in idx.items()]
    content = header + 'Object.freeze({' + ',\n'.join(rows) + '});\n'
    manifest = json.dumps(sorted(assets), ensure_ascii=False, separators=(',', ':'))
    version = digest((content + manifest + precache.read_text()).encode())[:12]
    js = "self.FOREST_CACHE='forest-detective-" + version + "';\nself.FOREST_ASSETS=" + manifest + ";\n"
    before = index.read_bytes(), precache.read_bytes()
    try:
        atomic(index, content.encode())
        atomic(precache, js.encode())
        for test in ['check-partner', 'check-math']:
            node('_tools/' + test + '.cjs', '--release')
    except BaseException:
        atomic(index, before[0])
        atomic(precache, before[1])
        raise
    print('配音已打包并更新离线清单，尚未推送或发布。')


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--record', action='store_true', help='使用付费服务生成未缓存的配音，完成后写入本地项目')
    arg.add_argument('--key-file', type=Path, help='项目目录之外的本地密钥文件')
    arg.add_argument('--workspace', default=os.getenv('DASHSCOPE_WORKSPACE_ID', ''))
    arg.add_argument('--limit', type=int, help='限制本次新合成的段数，便于先试听')
    args = arg.parse_args()
    if args.limit is not None and args.limit <= 0:
        arg.error('段数必须为正数')
    if not shutil.which('node'):
        arg.error('需要 Node.js 18 或以上版本')
    info = plan()
    lines = info['missing']
    todo = [t for t in lines if not cached(t).is_file()]
    print('索引缺少', len(lines), '段，其中数学', info['stats']['missingMath'],
          '段。本机仍需准备', len(todo), '段，原文', sum(map(len, todo)), '字符。')
    if not args.record or not lines:
        return
    if not shutil.which('ffmpeg'):
        arg.error('合成前需要安装 FFmpeg')
    if ROOT in CACHE.resolve().parents:
        arg.error('请把缓存放在项目之外')
    CACHE.mkdir(mode=0o700, parents=True, exist_ok=True)
    host = 'dashscope.aliyuncs.com'
    if args.workspace:
        if not re.fullmatch('[A-Za-z0-9-]+', args.workspace):
            arg.error('业务空间 ID 格式不正确')
        host = args.workspace + '.cn-beijing.maas.aliyuncs.com'
    key = os.environ.get('DASHSCOPE_API_KEY', '').strip()
    done = 0
    for text in todo:
        target = cached(text)
        if target.exists():
            continue
        wav = target.with_suffix('.wav')
        if not wav.exists():
            if args.limit and done >= args.limit:
                print('已达到本次上限。可试听缓存，去掉 --limit 后继续。')
                return
            if not key and args.key_file:
                src = args.key_file.expanduser().resolve()
                if ROOT in src.parents or not src.is_file():
                    arg.error('密钥文件必须位于项目外，且本机可读')
                keys = set(re.findall(r'sk-[A-Za-z0-9._-]+', src.read_text()))
                if len(keys) == 1:
                    key = keys.pop()
            if not key:
                arg.error('请在本机提供 DASHSCOPE_API_KEY 或只含一个百炼密钥的 --key-file')
            data = fetch_audio(text, key, host)
            atomic(wav, data, private=True)
            done += 1
            time.sleep(0.4)
        atomic(target, encode(wav.read_bytes()), private=True)
        wav.unlink()
        if done == 1 or done % 20 == 0:
            print('本次已合成', done, '段。最近一段', target.name, flush=True)
    if plan()['missing'] != lines:
        raise RuntimeError('Script changed during recording')
    pack(info)


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        sys.exit('已停止。重启时复用本机已下载的文件。')
    except HTTPError as e:
        sys.exit('请求未完成，HTTP ' + str(e.code) + '。请检查百炼配置或额度，再从本地缓存继续。')
    except Exception as e:
        sys.exit('未完成。请检查网络、项目、磁盘和本机工具。错误类型为 ' + type(e).__name__)

