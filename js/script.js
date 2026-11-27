const PH=[{n:"Farmácia Alfa",f:4},{n:"Drogaria Beta",f:5},{n:"Farma Gama",f:3.5},{n:"Drogaria Delta",f:4.5}];
// preços: [Alfa, Beta, Gama, Delta]; null = sem estoque
const CAT=[
{id:0,n:"Losartana potássica 50 mg",u:"30 comprimidos",p:[16.07,11.90,15.64,13.05]},
{id:1,n:"Metformina 850 mg",u:"30 comprimidos",p:[13.35,9.71,12.91,9.31]},
{id:2,n:"Sinvastatina 20 mg",u:"30 comprimidos",p:[18.00,13.24,17.47,15.82]},
{id:3,n:"Omeprazol 20 mg",u:"28 cápsulas",p:[16.66,11.71,15.97,13.79]},
{id:4,n:"Atenolol 50 mg",u:"30 comprimidos",p:[11.03,14.65,10.28,null]},
{id:5,n:"Anlodipino 5 mg",u:"30 comprimidos",p:[9.80,7.45,9.20,8.10]},
{id:6,n:"Enalapril 10 mg",u:"30 comprimidos",p:[12.40,10.15,11.90,9.60]},
{id:7,n:"Dipirona 500 mg",u:"10 comprimidos",p:[6.90,5.20,6.40,5.80]},
{id:8,n:"Paracetamol 750 mg",u:"20 comprimidos",p:[11.50,9.40,10.90,null]},
{id:9,n:"Ibuprofeno 600 mg",u:"20 comprimidos",p:[14.20,12.10,13.70,11.90]}];
const $=s=>document.querySelector(s);
const R=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let cart={},mode="del",cep="";

function opts(){
 const q=norm($("#q").value.trim());
 const l=CAT.filter(c=>!q||norm(c.n).includes(q));
 $("#opts").innerHTML=l.length?"":'<span class="empty">Nenhum remédio encontrado para essa busca.</span>';
 l.forEach(c=>{const b=document.createElement("button");b.type="button";b.className="opt";
  b.setAttribute("aria-pressed",!!cart[c.id]);b.innerHTML=c.n+" <small>"+c.u.split(" ")[0]+"</small>";
  b.onclick=()=>{cart[c.id]?delete cart[c.id]:cart[c.id]=1;draw()};$("#opts").appendChild(b)});
}
function cartUI(){
 const ids=Object.keys(cart);
 $("#cart").innerHTML=ids.length?"":'<div class="empty">Sua cesta está vazia. Toque nos remédios acima para adicionar.</div>';
 ids.forEach(i=>{const c=CAT[i],d=document.createElement("div");d.className="item";
  d.innerHTML='<span><b>'+c.n+'</b><small>'+c.u+'</small></span><span class="qty"><button type="button" aria-label="Diminuir">−</button><span>'+cart[i]+'</span><button type="button" aria-label="Aumentar">+</button></span>';
  const [m,p]=d.querySelectorAll("button");
  m.onclick=()=>{cart[i]>1?cart[i]--:delete cart[i];draw()};p.onclick=()=>{cart[i]++;draw()};
  $("#cart").appendChild(d)});
 $("#go").disabled=!ids.length;
}
function draw(){opts();cartUI();}

// distância simulada a partir do CEP (sem consulta externa)
function geo(){const s=cep.split("").reduce((a,d)=>a+ +d*7,0);
 return PH.map((_,i)=>{const km=.5+((s+i*13)%25)/10;return{km,min:Math.round(14+km*9)}})}

// testa todas as combinações de farmácias; cada item vai para a mais barata do grupo
function plan(items,sub){
 let tot=0,by={};
 for(const [c,q] of items){let b=-1;
  sub.forEach(i=>{const v=c.p[i];if(v!=null&&(b<0||v<c.p[b]))b=i});
  if(b<0)return null;(by[b]=by[b]||[]).push([c,q,c.p[b]]);tot+=c.p[b]*q}
 const fr=mode==="del"?sub.filter(i=>by[i]).reduce((a,i)=>a+PH[i].f,0):0;
 return{by,items:tot,fr,total:tot+fr}
}
function best(items,maxSize){let b=null;
 for(let m=1;m<16;m++){const sub=[0,1,2,3].filter(i=>m>>i&1);if(sub.length>maxSize)continue;
  const p=plan(items,sub);if(p&&(!b||p.total<b.total-1e-9||(Math.abs(p.total-b.total)<1e-9&&Object.keys(p.by).length<Object.keys(b.by).length)))b=p}
 return b}

function card(p,title,isBest,G){
 const ks=Object.keys(p.by);
 let h='<div class="opc'+(isBest?' best':'')+'"><h3>'+title+(isBest?'<span class="badge">Melhor preço</span>':'')+'</h3>';
 ks.forEach(i=>{h+='<h4>'+PH[i].n+'</h4><ul>'+p.by[i].map(([c,q,v])=>'<li>'+q+'× '+c.n+' – '+R(v*q)+'</li>').join("")+'</ul><div class="n">'+
  (mode==="del"?'Entrega em ~'+G[i].min+' min · frete '+R(PH[i].f):'Retirada no balcão · a '+G[i].km.toFixed(1).replace(".",",")+' km')+'</div>'});
 return h+'<div class="tot">'+R(p.total)+'<small>'+(mode==="del"?'itens '+R(p.items)+' + frete '+R(p.fr):'sem frete')+'</small></div></div>'}

function run(){
 const items=Object.keys(cart).map(i=>[CAT[i],cart[i]]);
 const G=geo(),one=best(items,1),split=best(items,4);
 $("#rt").textContent="Resultado para o CEP "+cep;
 let sav="",wins=false;
 if(one&&split&&split.total<one.total-.005){wins=true;const d=one.total-split.total;
  sav="Dividir a compra economiza "+R(d)+" ("+Math.round(d/one.total*100)+"%), já somando os fretes.";}
 else if(one){sav="Comprar tudo em "+PH[Object.keys(one.by)[0]].n+" é a opção mais barata para a sua cesta.";}
 else sav="Nenhuma farmácia tem a cesta completa. Veja abaixo quais itens estão sem estoque.";
 $("#sav").textContent=sav;
 let c="";
 if(one)c+=card(one,"Tudo em uma farmácia",!wins,G);
 if(split)c+=card(split,one?"Dividir entre farmácias":"Melhor combinação",wins||!one,G);
 $("#cards").innerHTML=c;
 // tabela lado a lado
 let t='<thead><tr><th>Item</th>'+PH.map((p,i)=>'<th>'+p.n+'<small>'+G[i].km.toFixed(1).replace(".",",")+' km · ~'+G[i].min+' min'+(mode==="del"?' · frete '+R(p.f):'')+'</small></th>').join("")+'</tr></thead><tbody>';
 items.forEach(([c,q])=>{const v=c.p.filter(x=>x!=null),mn=Math.min(...v);
  t+='<tr><td>'+q+'× '+c.n+'<small class="item-unit">'+c.u+'</small></td>'+c.p.map(x=>x==null?'<td class="no">Sem estoque</td>':'<td'+(x===mn?' class="min"':'')+'>'+R(x*q)+'</td>').join("")+'</tr>'});
 const tots=PH.map((_,i)=>{const p=plan(items,[i]);return p});
 t+='</tbody><tfoot><tr><td>Total dos itens</td>'+tots.map(p=>p?'<td>'+R(p.items)+'</td>':'<td class="no">Incompleta</td>').join("")+'</tr>';
 if(mode==="del")t+='<tr><td>Total com frete</td>'+tots.map(p=>p?'<td>'+R(p.total)+'</td>':'<td class="no">—</td>').join("")+'</tr>';
 $("#tbl").innerHTML=t+'</tfoot>';
 $("#res").hidden=false;
}
function setMode(m){mode=m;$("#m-del").setAttribute("aria-pressed",m==="del");$("#m-pick").setAttribute("aria-pressed",m==="pick");if(!$("#res").hidden)run()}
$("#m-del").onclick=()=>setMode("del");$("#m-pick").onclick=()=>setMode("pick");
$("#q").oninput=opts;
$("#cep").oninput=e=>{let v=e.target.value.replace(/\D/g,"").slice(0,8);e.target.value=v.length>5?v.slice(0,5)+"-"+v.slice(5):v;$("#err").textContent=""};
$("#f").onsubmit=e=>{e.preventDefault();
 const d=$("#cep").value.replace(/\D/g,"");
 if(d.length!==8){$("#err").textContent="Digite um CEP com 8 números.";$("#cep").focus();return}
 cep=$("#cep").value;$("#err").textContent="";
 $("#cepinfo").textContent="Buscando farmácias perto de "+cep+" (distâncias simuladas no protótipo).";
 run();$("#res").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
};
draw();
