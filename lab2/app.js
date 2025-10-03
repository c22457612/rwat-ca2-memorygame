/*get our draggable box id */
const box=document.getElementById('box')

/*get all elements of the cell class*/
const cells =document.querySelectorAll('.cell')
console.log(cells)

/*key for local storage */
const STORAGE_KEY='boxCellId'

/* retrieve key pair of storage key, the cell */
let storedCellId=localStorage.getItem(STORAGE_KEY)
console.log(storedCellId)

/*we are gonna use local storage to use a string as a key and map another string value to it */
/*we have string of id now we get the html dom node to append with */
/*we got cell id which is just a string, then we have to get the dom element to append to it */
function restoreBoxPosition(){
    let cell = document.getElementById(storedCellId)
    console.log("key pair is: "+ storedCellId)
    console.log("get element by id of key pair is: "+cell)
    cell.appendChild(box)
}

/*make the box draggable */
box.addEventListener('dragstart',(e)=>{
    e.dataTransfer.setData('text/plain','box');
});

restoreBoxPosition();
/* 
we got an array containing each cell element, we iterate through each one. 
we use an event listener which is a function a DOM node uses when something happens on an element
so im saying for the cell we listen for a dragover
example function:
element.addEventListener('eventName', listenerFunction);
when the event fires, the browser creates an event object and passes it as the first argument to the listener   
in my example I use a short arrow function instead of writing a seperate function to call prevent 
default on the event object.
in a normal browser when you try to drag a dom node, the browser rejects the drop by default so I 
need to tell the browser to not reject the drop in order for this to work
*/
cells.forEach((cell)=>{
    cell.addEventListener('dragover',(e)=> e.preventDefault());
    cell.addEventListener('drop',(e)=> {
        e.preventDefault();
        if(e.dataTransfer.getData('text/plain')==='box'){
            cell.appendChild(box);
            localStorage.setItem(STORAGE_KEY, cell.id);
            console.log(STORAGE_KEY)
            console.log(storedCellId)
        }
    })
})