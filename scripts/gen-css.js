/*
  Generator: Create one CSS file per JSX component/page and a master _all.css importer.
  - Components  -> src/styles/components/<Name>.css
  - Pages       -> src/styles/pages/<Name>.css
  - Also extracts simple className tokens from JSX and seeds empty selectors.
*/

const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const srcDir = path.join(projectRoot, 'src');
const componentsDir = path.join(srcDir, 'components');
const pagesDir = path.join(srcDir, 'pages');
const stylesRoot = path.join(srcDir, 'styles');
const stylesComponents = path.join(stylesRoot, 'components');
const stylesPages = path.join(stylesRoot, 'pages');
const allCssPath = path.join(stylesRoot, '_all.css');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function listJsxFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));
}

function readFileSafe(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return ''; }
}

function extractClassNames(source) {
  const matches = [];
  const regex = /className=\"([^\"]+)\"|className=\{`([^`}]+)`\}|className=\{\s*['\"]([^'\"]+)['\"]\s*\}/g;
  let m;
  while ((m = regex.exec(source)) !== null) {
    const group = m[1] || m[2] || m[3] || '';
    if (group) {
      group.split(/\s+/).forEach(cls => {
        if (cls && !matches.includes(cls)) matches.push(cls);
      });
    }
  }
  return matches;
}

function writeCss(targetPath, classNames, title) {
  const header = `/* Styles for ${title} */\n`;
  const blocks = classNames.map(cls => `.${cls} {\n}\n`).join('\n');
  const content = header + (blocks ? '\n' + blocks : '');
  fs.writeFileSync(targetPath, content, 'utf8');
}

function processDir(kind, fromDir, outDir) {
  ensureDir(outDir);
  const files = listJsxFiles(fromDir);
  const imports = [];
  for (const file of files) {
    const base = path.basename(file, '.jsx');
    const jsxPath = path.join(fromDir, file);
    const cssPath = path.join(outDir, `${base}.css`);
    const source = readFileSafe(jsxPath);
    const classes = extractClassNames(source);
    writeCss(cssPath, classes, `${kind} ${base}`);
    const relImport = path.relative(path.dirname(allCssPath), cssPath).replace(/\\/g, '/');
    imports.push(`@import "./${relImport}";`);
  }
  return imports;
}

function main() {
  ensureDir(stylesRoot);
  const imports = [];
  imports.push(...processDir('Component', componentsDir, stylesComponents));
  imports.push(...processDir('Page', pagesDir, stylesPages));
  fs.writeFileSync(allCssPath, imports.join('\n') + '\n', 'utf8');
  console.log(`Generated ${imports.length} CSS imports to ${path.relative(projectRoot, allCssPath)}`);
}

main();


