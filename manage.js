const api = "/api/students";

const table = document.getElementById("studentTable");

const totalStudents = document.getElementById("totalStudents");

const totalCourses = document.getElementById("totalCourses");

const modal = document.getElementById("modal");

const openModal = document.getElementById("openModal");

const closeModal = document.getElementById("closeModal");

const form = document.getElementById("studentForm");

const searchInput = document.getElementById("searchInput");

let chart;


// Open Modal

openModal.onclick = () => {
    modal.style.display = "flex";
};


// Close Modal

closeModal.onclick = () => {
    modal.style.display = "none";
};


// Fetch Students

async function fetchStudents(){

    const response = await fetch(api);

    const students = await response.json();

    displayStudents(students);

    updateDashboard(students);

    updateChart(students);
}


// Display Students

function displayStudents(students){

    table.innerHTML = "";

    students.forEach(student => {

        table.innerHTML += `
        
        <tr>

            <td>${student.full_name}</td>

            <td>${student.email}</td>

            <td>${student.phone}</td>

            <td>${student.course}</td>

            <td>${student.enrolled_on}</td>

            <td>

                <button
                    class="editBtn"
                    onclick="editStudent(${student.id})"
                >

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button
                    class="deleteBtn"
                    onclick="deleteStudent(${student.id})"
                >

                    <i class="fa-solid fa-trash"></i>

                </button>

            </td>

        </tr>
        `;
    });
}


// Dashboard

function updateDashboard(students){

    totalStudents.innerText = students.length;

    const courses = [...new Set(
        students.map(student => student.course)
    )];

    totalCourses.innerText = courses.length;
}


// Chart

function updateChart(students){

    const courseCounts = {};

    students.forEach(student => {

        courseCounts[student.course] =
            (courseCounts[student.course] || 0) + 1;
    });

    const labels = Object.keys(courseCounts);

    const data = Object.values(courseCounts);

    const ctx = document.getElementById("courseChart");

    if(chart){
        chart.destroy();
    }

    chart = new Chart(ctx, {

        type:'bar',

        data:{
            labels:labels,

            datasets:[{
                label:'Students Per Course',
                data:data
            }]
        }
    });
}


// Add Student

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const studentData = {

        full_name:
            document.getElementById("fullName").value,

        email:
            document.getElementById("email").value,

        phone:
            document.getElementById("phone").value,

        course:
            document.getElementById("course").value
    };

    await fetch(api, {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify(studentData)
    });

    Swal.fire({
        title:"Success",
        text:"Student Added Successfully",
        icon:"success"
    });

    form.reset();

    modal.style.display = "none";

    fetchStudents();
});


// Delete Student

async function deleteStudent(id){

    const result = await Swal.fire({

        title:"Delete Student?",

        text:"This action cannot be undone",

        icon:"warning",

        showCancelButton:true
    });

    if(result.isConfirmed){

        await fetch(`${api}/${id}`, {

            method:"DELETE"
        });

        fetchStudents();

        Swal.fire({
            title:"Deleted",
            text:"Student Deleted Successfully",
            icon:"success"
        });
    }
}


// Search

searchInput.addEventListener("keyup", async () => {

    const value = searchInput.value;

    const response = await fetch(
        `/api/students/search?q=${value}`
    );

    const students = await response.json();

    displayStudents(students);
});


// Initial Load

fetchStudents();