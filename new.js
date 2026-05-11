// function greet(name){
//     console.log("HELLO WORLD",name);
// }
// greet("Computer Science");
// greet();



// function student(details) {
//     console.log("Name:",details.name);
//     console.log("Roll No:",details.roll);
//     console.log("Course:",details.course);
// }
// student({
//     name:"Daksh",
//     roll:101,
//     course: "B.tech"
// });


// DEFAULT MESSAGE
// function greet(name,msg="Good Morning"){
//     console.log(msg + " "+ name);
// }
// greet("Vaibhav");
// greet("vaibhav","welcome");



// function add() {
//     let sum = 0;
//     for(let i  =0;i< arguments.length;i++){
//         sum += arguments[i];

//     }
//     return sum;
// }
// console.log(add(10,20,30));



// REST ARGUMENT
/*function add(...numbers){
    let sum =0;
    for (let n of numbers) {
        sum +=n;
    }
    return sum;
}

console.log(add(5,10,20,20));*/



// PRIMITIVE
// function update(val){
//     val=50;

// }
// let x =50;
// update(x);
// console.log(x);

// function updatearray(arr){
//     arr.push(4);
// }
// let nums = [1,2,3];
// updatearray(nums);
// console.log(nums);

// function fib(n){
//     if (n <=1) return n;
//     return fib(n-1) + fib(n-2)
// };
// console.log(fib(4));

function fib(n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

let n = 7; // number of terms
let series = "";

for (let i = 0; i < n; i++) {
    series += fib(i) + " ";
}

console.log(series);
