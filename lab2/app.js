/*get our draggable box id */
const box=document.getElementById('box')

/*get all elements of the cell class*/
const cells =document.querySelectorAll('.cell')
console.log(cells)

/*make the box draggable */
box.addEventListener('dragstart',(e)=>{
    e.dataTransfer.setData('text/plain','box');
});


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
        }
    })
})