
import { useState, useEffect, useContext } from 'react';
import { Form, Button } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import UserContext from '../UserContext';

export default function Register() {

    const {user} = useContext(UserContext);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [password, setPassword] = useState("");
    const [verifyPassword, setVerifyPassword] = useState("");

    const [isAdmin, setisAdmin] = useState(false);

    function registerUser(e) {

        e.preventDefault();

        fetch('http://localhost:4000/users/register', {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                firstName: firstName,
                lastName: lastName,
                email: email,
                mobileNumber: mobileNumber,
                password: password,
                verifyPassword: verifyPassword
            })
        })
        .then(res => res.json())
        .then(data => {

            console.log(data);

            if(data.message === "Registered Successfully") {

                setFirstName('');
                setLastName('');
                setEmail('');
                setMobileNumber('');
                setPassword('');
                setVerifyPassword('');

                Swal.fire({
                    title: "Registration Successful",
                    icon: "success",
                    text: "Registration Successful!"
                });

            } else {

                Swal.fire({
                    title: "Registration Failed",
                    icon: "error",
                    text: data.message || "Something went wrong."
                });

            }

        });

    }

    useEffect(() => {

        if(
            firstName !== "" &&
            lastName !== "" &&
            email !== "" &&
            mobileNumber !== "" &&
            password !== "" &&
            verifyPassword !== "" &&
            password === verifyPassword
        ) {

            setIsActive(true);

        } else {

            setIsActive(false);

        }

    }, [firstName, lastName, email, mobileNumber, password, verifyPassword]);

    return (

        <Form onSubmit={(e) => registerUser(e)}>

            <h1 className="my-5 text-center">Register</h1>

            <Form.Group>
                <Form.Label>First Name:</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter First Name"
                    required
                    value={firstName}
                    onChange={e => {setFirstName(e.target.value)}}
                />
            </Form.Group>

            <Form.Group>
                <Form.Label>Last Name:</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter Last Name"
                    required
                    value={lastName}
                    onChange={e => {setLastName(e.target.value)}}
                />
            </Form.Group>

            <Form.Group>
                <Form.Label>Email:</Form.Label>
                <Form.Control
                    type="email"
                    placeholder="Enter Email"
                    required
                    value={email}
                    onChange={e => {setEmail(e.target.value)}}
                />
            </Form.Group>

            <Form.Group>
                <Form.Label>Mobile Number:</Form.Label>
                <Form.Control
                    type="tel"
                    placeholder="Enter Mobile Number"
                    required
                    value={mobileNumber}
                    onChange={e => {setMobileNumber(e.target.value)}}
                />
            </Form.Group>

            <Form.Group>
                <Form.Label>Password:</Form.Label>
                <Form.Control
                    type="password"
                    placeholder="Enter Password"
                    required
                    value={password}
                    onChange={e => {setPassword(e.target.value)}}
                />
            </Form.Group>

            <Form.Group>
                <Form.Label>Confirm Password:</Form.Label>
                <Form.Control
                    type="password"
                    placeholder="Confirm Password"
                    required
                    value={verifyPassword}
                    onChange={e => {setVerifyPassword(e.target.value)}}
                />
            </Form.Group>

            {
                isActive

                ? <Button variant="primary" type="submit">Submit</Button>
                : <Button variant="primary" disabled>Submit</Button>
            }

        </Form>

    );

}
