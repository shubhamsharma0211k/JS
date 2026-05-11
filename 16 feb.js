// function greet(name,callback){  
//     console.log("Hello"+ name);
//     callback();
// }

// function sayBye() {
//     console.log("GoodBye!!!");
// }
// greet("Kashish",sayBye);

// function outer() {
//     let count = 0;
//     function inner(){
//         count ++;
//         console.log(count);
//     }
//     return inner;
// }
// let counter = outer();
// counter();
// counter();
// counter();

// function counter(){
//     let count= 0;
//     return {
//         increment:function(){
//             count++;
//             console.log(count);
//         },
//         decrement:function(){
//             count--;
//             console.log(count);
//         }
//     };
// }
// let c =counter();
// c.increment();//1
// c.increment();//2
// c.increment();//3
// c.decrement();//2
// console.log(c.count);//undefined

// function greetFactory(greeting){
//     return function(name){
//         console.log(greeting+ "," + name);
//     };
// }
// let sayHello =greetFactory("Hello");
// let sayHi =greetFactory("Hi");
// sayHello("Angad");
// sayHi("Aryan");

function createMultiplier(multiplier){
    return function(number){
        return number * multiplier;
    };
}
let double = createMultiplier(2);
let triple= createMultiplier(3);
console.log(double(5));
console.log(triple(5));