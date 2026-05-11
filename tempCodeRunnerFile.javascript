// Creating an object 
let student = { 
   name: "SHUBHAM SHARMA", 
   age: 19, 
   course: "B.E. CSE" 
}; 
 
// Accessing properties 
console.log("Name (dot notation):", student.name); 
console.log("Age (bracket notation):", student["age"]); 
 
// Adding dynamic property 
student.city = "Bilaspur";           // dot notation 
student["grade"] = "A";           // bracket notation 
 
console.log("City:", student.city); 
console.log("Grade:", student.grade); 
 
// Modifying property 
student.age = 21; 
console.log("Updated Age:", student.age); 
