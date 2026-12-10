
import { useState, useEffect, useContext } from 'react';
import { Form, Button } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import UserContext from '../UserContext';

export default function Login() {

    const { user, setUser } = useContext(UserContext);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [isAdmin, setIsAdmin] = useState(false);

    function authentication(e) {

        e.preventDefault();

        fetch('http://localhost:4000/users/login', {

            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })

        })
        .then(res => res.json())
        .then(data => {

            console.log(data);

            if(data.access) {

                localStorage.setItem('token', data.access);
                retrieveUserDetails(data.access);

                Swal.fire({
                    title: "Login Successful",
                    icon: "success",
                    text: "Irasshaimase!"
                });

                setEmail('');
                setPassword('');

            } else {

                Swal.fire({
                    title: "Login Failed",
                    icon: "error",
                    text: data.message || "Invalid email or password."
                });

            }

        });

    }

    const retrieveUserDetails = (token) => {

        fetch('http://localhost:4000/users/details', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
        .then(data => {

            setUser({
                id: data.user._id,
                isAdmin: data.user.isAdmin
            });

        });

    };

    useEffect(() => {

        if(email !== '' && password !== '') {

            setIsAdmin(true);

        } else {

            setIsAdmin(false);

        }

    }, [email, password]);

    return (

        <Form onSubmit={(e) => authentication(e)}>

            <h1 className="my-5 text-center">Login</h1>

            <Form.Group>
                <Form.Label>Email address:</Form.Label>
                <Form.Control
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </Form.Group>

            <Form.Group>
                <Form.Label>Password:</Form.Label>
                <Form.Control
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
            </Form.Group>

            {
                isAdmin

                ? <Button variant="primary" type="submit">
                    Submit
                  </Button>

                : <Button variant="danger" type="submit" disabled>
                    Submit
                  </Button>
            }

        </Form>

    );

}
