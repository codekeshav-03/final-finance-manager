const fs = require('fs');

const mapping = {
  // Accents
  'text-black dark:text-blue-400': 'text-blue-600 dark:text-blue-400',
  'text-black dark:text-emerald-400': 'text-emerald-600 dark:text-emerald-400',
  'text-black dark:text-rose-400': 'text-rose-600 dark:text-rose-400',
  'text-black dark:text-amber-400': 'text-amber-600 dark:text-amber-400',
  'text-black dark:text-purple-400': 'text-purple-600 dark:text-purple-400',
  'text-black dark:text-orange-400': 'text-orange-600 dark:text-orange-400',
  
  // Primary
  'text-black dark:text-zinc-50': 'text-zinc-900 dark:text-zinc-50',
  'text-black dark:text-zinc-100': 'text-zinc-900 dark:text-zinc-100',
  'text-black dark:text-zinc-200': 'text-zinc-900 dark:text-zinc-100',
  
  // Secondary/Tertiary
  'text-black dark:text-zinc-300': 'text-zinc-700 dark:text-zinc-300',
  'text-black dark:text-zinc-400': 'text-zinc-500 dark:text-zinc-400',
  'text-black dark:text-zinc-500': 'text-zinc-600 dark:text-zinc-400',
  'text-black dark:text-zinc-600': 'text-zinc-600 dark:text-zinc-500',
  
  // Specific Auth.tsx leftovers
  'text-black dark:text-black': 'text-zinc-900 dark:text-zinc-100',
  'text-black hover:text-black': 'text-zinc-900 hover:text-blue-600',
  'text-black dark:hover:text-blue-300': 'text-zinc-900 dark:hover:text-blue-400',
  
  // Placeholders
  'placeholder:text-black/50 dark:placeholder:text-zinc-500': 'placeholder:text-zinc-500 dark:placeholder:text-zinc-500',
  'placeholder:text-black/60 dark:placeholder:text-zinc-500': 'placeholder:text-zinc-500 dark:placeholder:text-zinc-500'
};

['src/App.tsx', 'src/components/Auth.tsx'].forEach(file => {
  const p = 'c:/Users/DESKTOP/Desktop/Keshav/' + file;
  let c = fs.readFileSync(p, 'utf8');
  
  // Replace mapped pairs
  Object.keys(mapping).forEach(key => {
    c = c.split(key).join(mapping[key]);
  });
  
  // Replace any remaining isolated text-black with text-zinc-900
  c = c.replace(/text-black(?!\/|\s+dark:)/g, 'text-zinc-900');
  
  fs.writeFileSync(p, c);
});
console.log('Done!');
