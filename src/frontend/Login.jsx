 import {
         registerWithEmail,
         loginWithEmail,
         loginWithGoogle
 } from "../api/Auth/authService";

const Login = () => {

    const [isLoginMode, setIsLoginMode] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try{
          if(isLoginMode){
           await loginWithEmail(email,password);
            }else if(password!==confirmPassword){
                setError("Passwords do not match");
                return;
            }
            await registerWithEmail(email,password);
        }catch(error){
            setError(error.message);
            console.error("Authentication error: ", error);
        }
    }


    const handleGoogleLogin = async () => {
        setError(null);
        try{
            await loginWithGoogle()}
        catch(error){
            setError(error.message);
            console.error("Google login error: ", error);
        }
    }
    // Your login component implementation here
    return (null);
}

export default Login;