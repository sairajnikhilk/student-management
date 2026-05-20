from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# MySQL Connection
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="nikhil@123",
    database="student_management"
)

cursor = db.cursor(dictionary=True)

@app.route('/')
def home():
    return render_template('manage.html')


@app.route('/api/students/<int:id>', methods=['GET'])
def get_single_student(id):

    query = """
        SELECT * FROM students
        WHERE id=%s
    """

    cursor.execute(query, (id,))

    student = cursor.fetchone()

    if not student:

        return jsonify({
            "message": "Student Not Found"
        }), 404

    return jsonify(student)


@app.route('/api/students', methods=['GET'])
def get_students():

    query = """
        SELECT * FROM students
        ORDER BY id DESC
    """

    cursor.execute(query)

    students = cursor.fetchall()

    return jsonify(students)

@app.route('/api/students', methods=['POST'])
def add_student():

    data = request.json

    full_name = data.get('full_name')
    email = data.get('email')
    phone = data.get('phone')
    course = data.get('course')

    if not all([full_name, email, phone, course]):

        return jsonify({
            "success": False,
            "message": "All fields are required"
        }), 400

    query = """
        INSERT INTO students
        (full_name, email, phone, course)
        VALUES (%s, %s, %s, %s)
    """

    values = (
        full_name,
        email,
        phone,
        course
    )

    try:

        cursor.execute(query, values)

        db.commit()

        return jsonify({
            "success": True,
            "message": "Student Added Successfully"
        })

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

@app.route('/api/students/<int:id>', methods=['PUT'])
def update_student(id):
    data = request.json

    full_name = data.get('full_name')
    email = data.get('email')
    phone = data.get('phone')
    course = data.get('course')

    query = """
        UPDATE students
        SET full_name=%s, email=%s, phone=%s, course=%s
        WHERE id=%s
    """

    values = (full_name, email, phone, course, id)

    cursor.execute(query, values)
    db.commit()

    if cursor.rowcount == 0:
        return jsonify({"error": "Student not found"}), 404

    return jsonify({
        "message": "Student updated successfully"
    })


@app.route('/api/students/<int:id>', methods=['DELETE'])
def delete_student(id):

    query = "DELETE FROM students WHERE id=%s"

    cursor.execute(query, (id,))

    db.commit()

    if cursor.rowcount == 0:

        return jsonify({
            "success": False,
            "message": "Student Not Found"
        }), 404

    return jsonify({
        "success": True,
        "message": "Student Deleted Successfully"
    })

@app.route('/api/students/search', methods=['GET'])
def search_students():

    q = request.args.get('q', '')

    search = f"%{q}%"

    query = """
        SELECT * FROM students
        WHERE full_name LIKE %s
        OR course LIKE %s
    """

    cursor.execute(query, (search, search))

    students = cursor.fetchall()

    return jsonify(students)

if __name__ == '__main__':
    app.run(debug=True)