// let attempts = 0;
// function check(){
//     attempts++;
//     if(document.getElementById("pwd").value === "admin"){
//         document.getElementById("msg").innerHTML = "Access Granted";
//     }
//     else if(attempts < 3){
//         document.getElementsById("msg").innerHTML = "Wrong Passwords. Attempts left: "+(3 - attempts);
//     }
//     else{
//         document.getElementById("msg").innerHTML = "Accounts Locked";
//     }
// }

// function outer(){
//     let count = 0;
//     return function inner() {
//         count ++;
//         alert("Count = " +count);

//     };
// }

// const counter = outer();

// function process(callback)
// {
//     callback();

// }

// function showMessage(){
//     alert("Callback Function Executed!");
// }

// function changeMarks(marks){
//     marks = 95;
//     document.getElementById("inside").innerHTML="Marks inside funstion:" + marks;
// }
// function updateMarks(){
//     let studentMarks = 80;
//     document.getElementById("before").innerHTML = "Marks before funstion call:" + studentMarks;
//     changeMarks(studentMarks);
//     document.getElementById("after").innerHTML = "Marks after funstion call:" + studentMarks;
// }


// function getRandomColor(){
//     let letters = "0123456789ABCDEF";
//     let color = "#";
//     for(let i = 0; i<6; i++){
//         color+=letters[Math.floor(Math.random()*16)];
//     }
//     return color;
// }

// function changeColor(){
//     document.body.style.backgroundColor = getRandomColor();
// }

// function toggleMode(){
//     if(document.body.style.backgroundColor === "black"){
//         document.body.style.backgroundColor = "white";
//         document.body.style.color = "black";
//     }
//     else{
//         document.body.style.backgroundColor = "black";
//         document.body.style.color = "white";
//     }
// }