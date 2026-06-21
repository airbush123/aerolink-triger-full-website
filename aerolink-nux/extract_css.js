const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'app/components');
const mainCssPath = path.join(__dirname, 'assets/css/main.css');

let allCss = '\n/* --- AUTO-EXTRACTED COMPONENT STYLES --- */\n';

const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.vue'));

for (const file of files) {
  const filePath = path.join(componentsDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Extract style scoped
  const styleRegex = /<style\s+scoped>([\s\S]*?)<\/style>/;
  const match = content.match(styleRegex);
  
  if (match) {
    console.log('Extracting CSS from:', file);
    const cssContent = match[1];
    allCss += `\n/* Component: ${file} */\n${cssContent}`;
    
    // Remove the style block from Vue file
    content = content.replace(styleRegex, '');
    fs.writeFileSync(filePath, content, 'utf-8');
  }
}

// Append to main.css
fs.appendFileSync(mainCssPath, allCss, 'utf-8');
console.log('Done! All CSS moved to main.css');
