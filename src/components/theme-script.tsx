const script = `(function(){try{var raw=localStorage.getItem('pelajarin:v1');var s=raw?JSON.parse(raw).settings:null;var theme=s&&s.theme?s.theme:'light';var text=s&&s.textSize?s.textSize:'md';var ctx=!s||!s.adaptations||s.adaptations.context!==false;var h=new Date().getHours();var night=h>=18||h<6;var resolved=theme==='dark'||(theme==='auto'&&ctx&&night)?'dark':'light';document.documentElement.dataset.theme=resolved;document.documentElement.dataset.text=text;}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
