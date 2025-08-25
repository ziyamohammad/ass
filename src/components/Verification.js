import axios from 'axios';
import React, { useState , useEffect} from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Verification = ({useremail}) => {
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(Array(5).fill(""));
 const [cooldown, setCooldown] = useState(0);
  const COOLDOWN_DURATION = 60;
  const navigate=useNavigate();

  useEffect(() => {
  if (cooldown > 0) {
    const interval = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }
}, [cooldown]);


  const handleChange = (value, index) => {
    if (/^[A-Za-z0-9]?$/.test(value)) { 
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);


     
       if (value && index < 4) {
          document.getElementById(`otp-input-${index + 1}`).focus();
        }
    }
  };

  const handleSubmit = async () => {
  try {
    setLoading(true)
    const enteredOtp = otp.join("");
    await axios.post(
      "https://register.mlcoe.tech/api/v1/student/verify",
      { otp: enteredOtp},
      {
        withCredentials: true,
  
      }
    );
   toast.info("OTP verified successfully!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar:false,
    });
    navigate("/Finalpage")
    setOtp(new Array(5).fill(""));
    
  } catch (error) {
    console.error("Error Response:", error.response?.data || error.message);
    toast.error("Invalid OTP. Please try again.");
  }finally {
      setLoading(false); // stop loading
    }
};
  const handleResend = async() => {
     if (cooldown > 0) {
      toast.warning(`Please wait ${cooldown}s before resending.`);
      return;
    }
    try {
       await axios.get("https://register.mlcoe.tech/api/v1/student/resend-otp",{withCredentials:true})
      toast.info("OTP Resent!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: true,
      });
        setOtp(new Array(5).fill(""));
    setCooldown(COOLDOWN_DURATION);
    } catch (error) {
      console.log(error.message);
       toast.error("OTP not send", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: true,
      });

    }
    
  };

  return (
    <div className="verification">
      
      <div className="verihead">Verification Code</div>
      <div className="para">
        We have sent a verification code to your college id <span>{useremail}</span>✏
      </div>
      <div className="otp">
        {otp.map((digit, index) => (
          <input
            key={index}
            id={`otp-input-${index}`}
            type="text"
            className="no"
            maxLength="1"
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === "Backspace") {
                if (otp[index]) {
                  const newOtp = [...otp];
                  newOtp[index] = "";
                  setOtp(newOtp);
                } else if (index > 0) {
                  const prevInput = document.getElementById(`otp-input-${index - 1}`);
                  if (prevInput) prevInput.focus();
                }
              }
            }}
          />
        ))}
      </div>
      
        <button className={loading?"submitbtn1":"submitbtn"} onClick={handleSubmit}
         disabled={loading}>
         {loading ? "Loading..." : "Verify"}
        </button>
     
      <div
        className="resend"
        onClick={handleResend}
        style={{
          opacity: cooldown === 0 ? 1 : 0.5,
          cursor: cooldown === 0 ? "pointer" : "not-allowed",
          pointerEvents: cooldown === 0 ? "auto" : "none"
        }}
      >
        {cooldown === 0 ? "Resend OTP" : `Resend OTP (${cooldown}s)`}
      </div>
    </div>
  );
};

export default Verification;
