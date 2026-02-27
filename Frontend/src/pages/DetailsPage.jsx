import React, { useState } from "react";
import submitForm from "../controller/formSubmit.js";

function DetailsPage() {
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [customerData, setCustomerData] = useState();
    const [msg,setMsg]=useState(false)
    const handleSubmit = (e) => {
        e.preventDefault();
        if(!email || !phoneNumber){
            setMsg(true);
            return;
        }
        setMsg(false);
        console.log(email, phoneNumber);
        console.log("Submitting...");
        submitForm(email, phoneNumber, setCustomerData);
        setEmail("");
        setPhoneNumber("");
    }
    // console.log(customerData)
    return <>
        <h1 className="text-3xl font-medium">Customer Details Page</h1>
        <form className=" m-auto mt-5 p-5 grid gap-5 w-1/2">
            <input onChange={(e) => (setEmail(e.target.value))} className="border-2 p-1 rounded" type="email" placeholder="Enter Email" value={email} />
            <input onChange={(e) => (setPhoneNumber(e.target.value))} className="border-2 p-1 rounded" type="text" placeholder="Enter Phone Number" value={phoneNumber} />
            <button onClick={handleSubmit} className="border-2 p-1 rounded bg-blue-400 hover:bg-blue-600 hover:text-white hover:border-black cursor-pointer" type="submit">Submit Form</button>
        </form>
        {msg && <p className="text-red-600">Please enter email and phone number.</p>}

        {(!msg && customerData) &&
            <div>
                <p className="text-2xl bg-green-400 p-2">Response from API</p>
                <div className="bg-red-300 p-2">
                    <p className="text-xl">Emails are : </p>
                    {
                        customerData.contact.emails.map((email, idx) => (
                            <p key={idx}>{email}</p>
                        ))
                    }
                </div>
                <div className="bg-yellow-200 p-2">
                    <p className="text-xl">Pnone Numbers are : </p>
                    {
                        customerData.contact.phoneNumbers.map((phone, idx) => (
                            <p key={idx}>{phone}</p>
                        ))
                    }
                </div>
            </div>
        }
    </>
}

export default DetailsPage;