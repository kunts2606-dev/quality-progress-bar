import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const root = new URL('../', import.meta.url);
const source = name => readFile(new URL('src/' + name, root),'utf8');
const [{outputFiles}, progressStyles, demoStyles] = await Promise.all([
  build({
    entryPoints: [fileURLToPath(new URL('src/demo.jsx', root))],
    bundle: true,
    minify: true,
    define: {'process.env.NODE_ENV': '"production"'},
    write: false,
    format: 'iife',
    target: 'es2022',
  }),
  source('quality-progress.css'),
  source('demo.css')
]);

const script = outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Шкала качества требований</title>
<style>${progressStyles}\n${demoStyles}</style>
</head>
<body>
<div id="demo"></div>
<script>${script}</script>
</body>
</html>
`;

const output = new URL('demo/',root);
await mkdir(output,{recursive:true});
await writeFile(new URL('Quality-Progress-Bar.html',output),html);
