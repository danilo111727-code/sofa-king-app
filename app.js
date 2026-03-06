
function show(id){
document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'))
document.getElementById(id).classList.add('active')
}

let db=JSON.parse(localStorage.getItem("sofaking"))||{
materiais:[],
modelos:[],
vendas:[],
unidades:["metro","quilo","litro","unidade"],
consumoItens:[],
consumoDados:{}
}

let itens=[]

function save(){localStorage.setItem("sofaking",JSON.stringify(db))}

function toggleGlobalEdit(){
document.body.contentEditable = !document.body.isContentEditable
}

function init(){

renderUnidades()
renderMateriais()
renderSelectMateriais()
renderSelectModelos()
renderConsumoTabela()
renderCharts()

}

function renderUnidades(){

let sel=document.getElementById("matUnidade")
if(!sel)return

sel.innerHTML=""
db.unidades.forEach(u=>{

let opt=document.createElement("option")
opt.text=u
sel.add(opt)

})

}

function addUnidade(){

let nome=document.getElementById("novaUnidade").value
if(!nome)return

db.unidades.push(nome)
save()
renderUnidades()

}

function addMaterial(){

let nome=document.getElementById("matNome").value
let valor=document.getElementById("matValor").value
let unidade=document.getElementById("matUnidade").value

db.materiais.push({nome,valor:Number(valor),unidade})
save()

renderMateriais()
renderSelectMateriais()

}

function renderMateriais(){

let lista=document.getElementById("listaMateriais")
if(!lista)return

lista.innerHTML=""

db.materiais.forEach((m,i)=>{

let li=document.createElement("li")
li.innerText=m.nome+" ("+m.unidade+") R$"+m.valor

li.onmousedown=()=>{

setTimeout(()=>{
db.materiais.splice(i,1)
save()
renderMateriais()
},2000)

}

lista.appendChild(li)

})

}

function renderSelectMateriais(){

let sel=document.getElementById("orcMaterial")
if(!sel)return

sel.innerHTML=""

db.materiais.forEach(m=>{

let o=document.createElement("option")
o.text=m.nome
sel.add(o)

})

}

document.addEventListener("change",e=>{

if(e.target.id=="orcMaterial"){

let mat=db.materiais.find(x=>x.nome==e.target.value)
if(mat) document.getElementById("orcUnidade").innerText=mat.unidade

}

})

function addItem(){

let nome=document.getElementById("orcMaterial").value
let qtd=document.getElementById("orcQtd").value

let mat=db.materiais.find(x=>x.nome==nome)
if(!mat)return

let valor=mat.valor*qtd
itens.push(valor)

let li=document.createElement("li")
li.innerText=nome+" x "+qtd+" "+mat.unidade+" = "+valor

document.getElementById("orcLista").appendChild(li)

recalc()

}

function recalc(){

let total=0
itens.forEach(v=>total+=v)

let lucro=document.getElementById("lucro").value||0
total=total+(total*(lucro/100))

document.getElementById("orcTotal").innerText=total.toFixed(2)

}

function salvarModelo(){

let nome=document.getElementById("modeloNome").value
let valor10=document.getElementById("valor10").value

db.modelos.push({nome,valor10})
save()

gerarCatalogo(valor10)

document.getElementById("orcLista").innerHTML=""
document.getElementById("orcTotal").innerText="0"
document.getElementById("modeloNome").value=""
document.getElementById("valor10").value=""
itens=[]

renderSelectModelos()

}

function gerarCatalogo(valor10){

let tabela=document.getElementById("catalogoTabela")

tabela.innerHTML="<tr><th>Metragem</th><th>Preço</th></tr>"

for(let i=120;i<=400;i+=10){

let preco=(i/10)*valor10

let tr=document.createElement("tr")

let td1=document.createElement("td")
td1.innerText=i+" cm"

let td2=document.createElement("td")
td2.innerText=preco.toFixed(2)

tr.appendChild(td1)
tr.appendChild(td2)

tabela.appendChild(tr)

}

}

function renderSelectModelos(){

let sel=document.getElementById("consModelo")
if(!sel)return

sel.innerHTML=""
db.modelos.forEach(m=>{

let o=document.createElement("option")
o.text=m.nome
sel.add(o)

})

}

function addConsumoItem(){

let nome=document.getElementById("itemConsumo").value
if(!nome)return

db.consumoItens.push(nome)
save()

renderConsumoTabela()

}

function renderConsumoTabela(){

let tabela=document.getElementById("consumoTabela")
if(!tabela)return

tabela.innerHTML=""

let header="<tr><th>Metragem</th>"
db.consumoItens.forEach(i=>header+="<th>"+i+"</th>")
header+="</tr>"
tabela.innerHTML+=header

for(let m=120;m<=400;m+=10){

let row="<tr><td>"+m+"</td>"
db.consumoItens.forEach(()=>row+="<td contenteditable='true'></td>")
row+="</tr>"

tabela.innerHTML+=row

}

}

function salvarConsumo(){

let tabela=document.getElementById("consumoTabela")
let data=[]

for(let r=1;r<tabela.rows.length;r++){

let row=tabela.rows[r]
let metragem=row.cells[0].innerText

let valores=[]

for(let c=1;c<row.cells.length;c++){
valores.push(row.cells[c].innerText)
}

data.push({metragem,valores})

}

let modelo=document.getElementById("consModelo").value
db.consumoDados[modelo]=data

save()

}

function registrarVenda(){

let modelo=document.getElementById("vendaModelo").value
let valor=document.getElementById("vendaValor").value

db.vendas.push({modelo,valor:Number(valor)})
save()

renderCharts()

}

function renderCharts(){

let vendas={}
let lucro={}

db.vendas.forEach(v=>{

vendas[v.modelo]=(vendas[v.modelo]||0)+1
lucro[v.modelo]=(lucro[v.modelo]||0)+v.valor

})

draw("chartVendidos",vendas)
draw("chartLucro",lucro)

}

function draw(id,data){

let ctx=document.getElementById(id)
if(!ctx)return

new Chart(ctx,{
type:'bar',
data:{labels:Object.keys(data),datasets:[{data:Object.values(data)}]},
options:{indexAxis:'y'}
})

}

init()
