import axios from "axios";

const baseUrl = "http://localhost:8080/identify";

const submitForm = async (email, phoneNumber, setCustomerData) => {
    try {
        console.log("Controller...", email, phoneNumber);
        const response = await axios.post(baseUrl, { email, phoneNumber });
        console.log(response);
        if (response.status == 200) {
            setCustomerData(response.data);
        }
    }
    catch (error) {
        console.log("Form submit error...", error);
    }
}
export default submitForm;

