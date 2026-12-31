/* Pequeño motor para las páginas de marta roxx: rellena la plantilla con los datos de cada página y la actualiza sin perder el estado.
   + COPY: los textos se pueden cambiar desde una Google Sheet sin tocar el código.
     Columna C = texto original (no tocar), columna D = texto que quieres en la web.
     Si D está vacía, se queda el texto original. */
(function(){
  /* ID de la Google Sheet del copy (lo que va entre /d/ y /edit en su enlace). Vacío = desactivado. */
  var COPY_SHEET_ID='1stkeIJ6xZ6gS1J4LvihqQZEBBA153HpgjbYyZMBAGW8';
  var COPY_URL=COPY_SHEET_ID?'https://docs.google.com/spreadsheets/d/'+COPY_SHEET_ID+'/gviz/tq?tqx=out:csv&headers=1':'';
  var CACHE_KEY='copy-cache:'+COPY_SHEET_ID;
  var COPY=null,renders=[];
  var ATTRS={alt:1,'aria-label':1,placeholder:1,title:1};
  function norm(s){return String(s).replace(/\s+/g,' ').trim()}
  function dump(s,where){var d=window.__COPY_DUMP;if(!d)return;if(where==='style'||where==='script')return;var k=norm(s);if(k&&/\p{L}/u.test(k))d.push(k)}
  function tr(s,where){if(!s)return s;dump(s,where);if(!COPY||where==='style'||where==='script')return s;var k=norm(s);if(!k)return s;var v=COPY[k];if(v==null)return s;
    return s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0]}
  function parseCSV(t){var rows=[],row=[],f='',q=false,i,c;
    for(i=0;i<t.length;i++){c=t[i];
      if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"')q=true;else if(c===','){row.push(f);f=''}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}
      else f+=c}
    if(f||row.length){row.push(f);rows.push(row)}return rows}
  function toMap(rows){var m={};rows.slice(1).forEach(function(r){var o=norm(r[2]||''),n=(r[3]||'').trim();if(o&&n&&n!==o)m[o]=n});return m}
  function setCopy(m){COPY=m;renders.forEach(function(f){f()})}
  try{var c0=COPY_URL&&localStorage.getItem(CACHE_KEY);if(c0)COPY=JSON.parse(c0)}catch(e){}
  if(window.__COPY_OVERRIDE)COPY=window.__COPY_OVERRIDE;
  if(COPY_URL&&window.fetch){fetch(COPY_URL,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
    var m=toMap(parseCSV(t));try{localStorage.setItem(CACHE_KEY,JSON.stringify(m))}catch(e){}
    if(JSON.stringify(m)!==JSON.stringify(COPY||{}))setCopy(m)}).catch(function(){})}

  var H=/\{\{\s*([^}]*?)\s*\}\}/g;
  function get(sc,e){e=(e||'').trim();if(e==='false')return false;if(e==='true')return true;if(e==='null')return null;
    if(/^-?\d+(\.\d+)?$/.test(e))return +e;if(/^(['"]).*\1$/.test(e))return e.slice(1,-1);
    var v=sc;e.split('.').forEach(function(p){v=v==null?undefined:v[p]});return v}
  function full(s){var m=(s||'').match(/^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/);return m?m[1]:null}
  function interp(s,sc){return s.replace(H,function(_,e){var v=get(sc,e);return v==null||v===false?'':String(v)})}
  function build(node,sc,out){
    node.childNodes.forEach(function(n){
      if(n.nodeType===3){var tx=interp(n.data,sc);out.appendChild(document.createTextNode(out.className==='tsm-c'?tx:tr(tx,out.localName)));return}
      /* frases escritas letra a letra: si la frase (.tsm-sr) cambió en la Sheet, se regeneran sus letras */
      var pv=n.previousElementSibling;
      if(n.localName==='span'&&n.getAttribute('aria-hidden')==='true'&&pv&&pv.className==='tsm-sr'&&out.lastChild&&norm(out.lastChild.textContent)!==norm(pv.textContent)){
        var hs=document.createElement('span');hs.__a={'aria-hidden':'true'};hs.__on={};hs.setAttribute('aria-hidden','true');
        Array.from(out.lastChild.textContent).forEach(function(ch){var s=document.createElement('span');s.__a={'class':'tsm-c'};s.__on={};s.setAttribute('class','tsm-c');s.appendChild(document.createTextNode(ch));hs.appendChild(s)});
        out.appendChild(hs);return}
      if(n.nodeType!==1)return;
      var tag=n.localName;
      if(tag==='sc-for'){var list=get(sc,full(n.getAttribute('list')))||[],as=n.getAttribute('as')||'item';
        list.forEach(function(it,i){var s2=Object.create(sc);s2[as]=it;s2.index=i;build(n,s2,out)});return}
      if(tag==='sc-if'){if(get(sc,full(n.getAttribute('value'))))build(n,sc,out);return}
      var el=n.namespaceURI&&n.namespaceURI!=='http://www.w3.org/1999/xhtml'?document.createElementNS(n.namespaceURI,n.localName):document.createElement(tag);
      el.__a={};el.__on={};
      Array.prototype.forEach.call(n.attributes,function(at){var nm=at.name,val=at.value;
        if(nm.indexOf('hint-')===0)return;
        if(nm==='ref'){el.__ref=get(sc,full(val));return}
        if(/^on[a-z]+$/.test(nm)&&full(val)!==null){el.__on[nm]=get(sc,full(val));return}
        var f=full(val);var v=f!==null?get(sc,f):interp(val,sc);
        if(v==null||v===false)return;
        v=String(v);if(ATTRS[nm])v=tr(v);
        el.__a[nm]=v;el.setAttribute(nm,v)});
      Object.keys(el.__on).forEach(function(k){el[k]=el.__on[k]});
      build(n.content||n,sc,el);out.appendChild(el)})}
  function morph(a,b){
    var an=Array.prototype.slice.call(a.childNodes),bn=Array.prototype.slice.call(b.childNodes);
    bn.forEach(function(y,i){var x=an[i];
      if(!x){a.appendChild(y);return}
      if(x.nodeType!==y.nodeType||(x.nodeType===1&&x.nodeName!==y.nodeName)){a.replaceChild(y,x);return}
      if(x.nodeType===3){if(x.data!==y.data)x.data=y.data;return}
      if(x.nodeType!==1)return;
      var old=x.__a||{},nw=y.__a||{};
      Object.keys(old).forEach(function(k){if(!(k in nw))x.removeAttribute(k)});
      Object.keys(nw).forEach(function(k){if(old[k]!==nw[k])x.setAttribute(k,nw[k])});
      x.__a=nw;
      Object.keys(x.__on||{}).forEach(function(k){if(!(k in y.__on))x[k]=null});
      Object.keys(y.__on||{}).forEach(function(k){x[k]=y.__on[k]});x.__on=y.__on;x.__ref=y.__ref;
      morph(x,y)});
    for(var i=an.length-1;i>=bn.length;i--)a.removeChild(an[i])}
  function refs(root){root.querySelectorAll('*').forEach(function(el){if(typeof el.__ref==='function')el.__ref(el)})}
  function DCLogic(){this.state={};this.props={}}
  DCLogic.prototype.setState=function(p){var prev=this.state||{};this.state=Object.assign({},prev,typeof p==='function'?p(prev):p);this.__sched(prev)};
  window.DCLogic=DCLogic;
  window.DC={mount:function(Comp){
    var tpl=document.getElementById('tpl'),root=document.getElementById('app'),c=new Comp(),pending=null,mounted=false,previo=true;
    if(!c.state)c.state={};
    function render(){var f=document.createElement('div');build(tpl.content,c.renderVals(),f);
      if(!mounted){if(previo){root.textContent='';previo=false}while(f.firstChild)root.appendChild(f.firstChild)}else morph(root,f);refs(root)}
    c.__sched=function(prev){if(!mounted)return;if(pending)return;pending=prev;
      Promise.resolve().then(function(){var p=pending;pending=null;render();if(c.componentDidUpdate)c.componentDidUpdate({},p)})};
    renders.push(function(){if(mounted)render()});if(window.__COPY_DUMP)window.__DC_INST=c;
    render();mounted=true;if(c.componentDidMount)c.componentDidMount()}};
})();
