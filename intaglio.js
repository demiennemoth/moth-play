// Copperplate miniatures. Open strokes are burin marks, closed faces use a hatched ground.
window.Intaglio=(()=>{
 const cuts={
 spool:['M12 12C9 3 48 3 46 12L45 16L40 19V43L46 46V51C43 60 14 60 11 51V46L17 43V19L12 16Z','M12 12C16 20 43 20 46 12M21 11C22 7 36 7 37 11C36 15 22 15 21 11M17 20L40 25M17 24L40 29M17 28L40 33M17 32L40 37M17 36L40 41M17 40L38 44M17 43Q29 49 40 43M11 46Q27 56 46 46M40 36C64 37 43 63 58 54C63 51 58 44 54 48M48 43L59 9L55 16L58 17'],

 mushroom:['M3 32C4 8 26 4 35 6Q55 7 61 33Q50 41 37 39L45 56Q31 64 19 56L26 39Q8 38 3 32Z','M5 31Q25 23 59 32M10 31L24 36M17 29L27 35M46 30L36 36M52 32L39 37M29 36L25 54M33 39L36 54M19 18L24 14M34 12L37 14M44 21L50 23M12 25L16 22'],
 bloom:['M33 3L40 17 58 12 50 28 62 38 43 41 43 56 32 46 20 57 21 41 2 38 14 27 6 12 24 17Z','M33 9L32 46M11 17L43 40M52 17L21 40M12 35L51 35M20 31Q22 15 33 19Q46 20 43 32Q39 42 25 39Z'],
 lamp:['M32 2Q19 11 28 16L10 25 16 28 20 53 16 58 48 58 44 53 48 28 54 25 36 16Q45 11 32 2ZM20 29H44L41 51H23Z','M32 7q-8 7 0 8q8-1 0-8M14 25H50M22 22H42M24 28L27 52M40 28L37 52M29 47Q24 42 33 32Q32 37 36 41Q40 48 29 47M21 54H43'],
 plot:['M4 40L30 27 60 39 60 49 34 62 4 50ZM25 12L33 4 41 12 35 21 35 38 31 39 30 21Z','M5 41L34 53 59 40M34 53V61M14 44L25 39M25 49L36 44M37 50L50 43M33 8L29 13 34 17 37 12ZM9 35Q0 22 17 19Q20 28 13 31L17 39M46 35Q45 20 57 17Q61 30 49 31'],
 feed:['M31 22C13 15 4 35 22 46L34 60 38 49C61 38 55 18 39 22L37 14 29 12ZM32 16Q11 19 9 2Q26 2 32 16M38 15Q37 2 56 3Q51 19 38 15','M33 21L31 7M33 19L50 7M33 20L14 6M18 31Q25 23 39 27M18 36Q32 29 48 33M22 41Q34 36 44 39M26 45L39 43M31 50L36 48'],
 seeds:['M30 54Q3 49 6 21Q26 24 30 54ZM33 41Q31 12 59 8Q55 39 33 41ZM31 23Q12 16 15 1Q35 6 31 23Z','M31 60L30 18M31 48L52 16M31 55L10 27M20 43L19 32M37 38L50 29M42 30L43 20M29 20L18 6M7 60Q31 54 56 60'],
 dress:['M24 3L32 10 40 3 55 13 50 26 43 23 41 30 56 54Q32 65 8 54L23 30 21 23 14 26 9 13Z','M22 29H42M22 32H42M16 12L24 25M48 12L40 25M28 34L20 55M36 34L44 55M32 36V57M26 14L37 24H26L37 14ZM12 51Q32 60 52 51'],
 sleep:['M40 4C-9 4 1 77 53 51C22 49 20 17 40 4ZM45 10L47 20 56 23 47 26 45 37 42 26 33 23 42 20Z','M25 13Q-3 44 39 54M18 30L25 32M18 34L26 36M19 38L29 40M23 43L34 45'],
 bag:['M22 13Q32 22 42 13L38 4 32 8 23 3ZM22 19Q-10 55 25 59H40Q73 55 42 19Z','M17 16H47M25 21L17 39M38 21L48 39M32 26L43 40 32 54 21 40ZM32 30V50M12 48Q24 58 50 50'],
 wash:['M23 3H41V12H37V22Q60 33 48 55Q32 63 16 55Q4 33 27 22V12H23ZM15 36Q24 31 33 36T49 36L45 52Q32 59 19 52Z','M23 13H41M24 18H39M27 27Q17 32 18 44M29 31Q32 19 36 31M16 42Q28 39 40 43M21 50L41 48'],
 }
 const plates={pet:'moth',care:'moth',wing:'moth',house:'home',collection:'album',case:'shop',book:'journal',quests:'journal',star:'oracle',play:'oracle',help:'journal',settings:'gear',moon:'phases',clock:'gear',leaf:'garden',yard:'garden',camera:'map',tickle:'moth',focus:'moth',top:'map'}
 const icons=new Map()
 return key=>{
  if(icons.has(key))return icons.get(key)
  if(!cuts[key])return '<img class="gi-icon etching" width="32" height="32" alt="" src="engraving/'+(plates[key]||key)+'.png">'
  const [face,lines]=cuts[key]
  const hatch=Array.from({length:26},(_,j)=>'M'+(j*4-42)+' 64l42-64').join('')
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#eee9dc" stroke-linejoin="round"><clipPath id="a"><path d="'+face+'"/></clipPath><path d="'+face+'" fill="#312e2b" stroke-width="2.1"/><path clip-path="url(#a)" stroke-width="1.25" opacity=".76" d="'+hatch+'"/><path stroke-width="2.2" d="'+lines+'"/></svg>'
  const icon='<img class="gi-icon etching" width="32" height="32" alt="" src="data:image/svg+xml,'+encodeURIComponent(svg)+'">'
  icons.set(key,icon)
  return icon
 }
})()
