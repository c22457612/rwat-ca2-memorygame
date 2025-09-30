/*get our draggable box id */
const box=document.getElementById('box')

/*get all elements of the cell class*/
const cells =document.querySelectorAll('.cell')
console.log(cells)

/*make the box draggable */
box.addEventListener('dragstart',(e)=>{
    e.dataTransfer.setData('text/plain','box');
});

cells.forEach((cell)=>{
    cell.addEventListener('dragover',(e)=> e.preventDefault());
    cell.addEventListener('drop',(e)=> {
        e.preventDefault();
        if(e.dataTransfer.getData('text/plain')==='box'){
            cell.appendChild(box);
        }
    })
})