import axios from 'axios';

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import ReCAPTCHA from 'react-google-recaptcha';

const Input = ({handleevent}) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
 const recaptchaRef = useRef();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [univRoll, setUnivRoll] = useState('');
  const [gender, setGender] = useState('');
  const [scholarType, setScholarType] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');

 const[domain,setDomain]=useState("")
 
 const [captchaToken, setCaptchaToken] = useState('');



  const regexPatterns = {
    name: /^[A-Za-z\s]{3,30}$/, 
    branch: /^[A-Za-z\s()]+$/,
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    mobile: /^[6-9][0-9]{9}$/, 
    studentNumber: /^23\d{3,8}$/,   // ✅ must start with 24 + 5–8 digits
    univRoll: /^23\d{10,13}$/  
  };
  // const handleCaptcha = async(token) => {
  //   setCaptchaToken(token);
  //    try {
  //    await axios.post("http://localhost:5000/api/v1/student/validate", {recaptchaValue:token},{withCredentials:true});
  // } catch (err) {
  //   console.error("Captcha verification failed:", err.response?.data || err.message);
  // }
  // };

  // useEffect(() => {
  //   // Run only once on mount
  //   const containerWidth = containerRef.current?.offsetWidth || window.innerWidth;
  //   if (containerWidth < 564) {
  //     setCaptchaSize("compact");
  //   } else {
  //     setCaptchaSize("normal");
  //   }
  // }, []); // ✅ empty dependency → runs on


 const validateField = (field, value) => {
  const pattern = regexPatterns[field];
  if (pattern && !pattern.test(value)) {
    setErrors((prev) => ({ ...prev, [field]: `Invalid ${field}` }));
    return;
  }


  if (field === "studentNumber" && !(value.startsWith("24") || value.startsWith("23"))) {
  setErrors((prev) => ({ ...prev, studentNumber: "Student number must start with  24" }));
  return;
}

if (field === "univRoll" && !(value.startsWith("24") || value.startsWith("23"))) {
  setErrors((prev) => ({ ...prev, univRoll: "University roll must start with  24" }));
  return;
}

 
  setErrors((prev) => {
    const { [field]: _, ...rest } = prev;
    return rest;
  });

  
  if ((field === "email" || field === "studentNumber") && email && studentNumber) {
    const emailMatch = email.match(/\d+/g); 
    const numberInEmail = emailMatch ? emailMatch.join('') : '';
    if (!email.includes(studentNumber) || !numberInEmail.includes(studentNumber)) {
      setErrors((prev) => ({
        ...prev,
        email: "Student number does not match with email ID",
      }));
    } else {
      setErrors((prev) => {
        const { email: _, ...rest } = prev;
        return rest;
      });
    }
  }
};


  const handleClick = async (e) => {
  e.preventDefault();

  // 1️⃣ Validate required fields
  if (
    !name || !branch || !univRoll || !gender || !scholarType ||
    !studentNumber || !email || !mobile || !domain
  ) {
    toast.error("Please fill all the required fields.");
    return;
  }

  if (!email.includes(studentNumber)) {
    toast.error("Student number must match the number in email ID.");
    return;
  }

  if (Object.keys(errors).length > 0) {
    toast.error("Please fix the highlighted errors.");
    return;
  }

  if (recaptchaRef.current) {
      try {
        const token = await recaptchaRef.current.executeAsync();
        if (!token) {
          toast.error("reCAPTCHA verification failed. Please try again.");
          return;
        }
        setCaptchaToken(token);
        
        // Validate reCAPTCHA with backend
        const captchaResponse = await axios.post(`https://register.mlcoe.tech/api/v1/student/validate`, {
          recaptchaValue: token
        });
        
        if (!captchaResponse.data.success) {
          toast.error("Security verification failed. Please try again.");
          recaptchaRef.current.reset();
          return;
        }
      } catch (captchaError) {
        console.error("reCAPTCHA error:", captchaError);
        toast.error("Security verification failed. Please try again.");
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        return;
      }
    } else {
      toast.error("Security verification not loaded. Please refresh and try again.");
      return;
    }

    setLoading(false);

  try {
    setLoading(true);

    // 4️⃣ Prepare form data
    const formData = {
        fullName:name,
        branch:branch,
        rollNumber:univRoll,
        gender:gender,
        scholar:scholarType,
        studentNumber:studentNumber,
        studentEmail:email,
        mobileNumber:mobile,
        domain:domain
      };

    // 5️⃣ Submit registration
    await axios.post(
      "https://register.mlcoe.tech/api/v1/student/register",
      formData,
      { withCredentials: true } // needed for session-based OTP
    );

    handleevent(email)

    toast.success("Form submitted successfully! 🎉");
    setTimeout(() => {
      navigate("/verify");
    }, 1500);

    // 6️⃣ Clear form
    setName("");
    setBranch("");
    setUnivRoll("");
    setGender("");
    setScholarType("");
    setStudentNumber("");
    setEmail("");
    setMobile("");
    setDomain("");

  } catch (error) {
  console.error("Registration error:", error);

  if (error.response?.data) {
    const backendMessage = 
      error.response.data.message || 
      error.response.data.error || 
      JSON.stringify(error.response.data);
    toast.error(backendMessage);
  } else if (error.request) {
    toast.error("No response from server. Please check your internet or backend.");
  } else {
    toast.error(error.message || "Unexpected error occurred.");
  }
} finally {
  setLoading(false);   // ✅ moved outside
}
};


  return (
    <div className="inputcontainer">
      <form>
        <div className="name">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={(e) => validateField("name", e.target.value)}
            required
          />
          {errors.name && <small className="error">{errors.name}</small>}
        </div>

        <div className="input">
          <label htmlFor="branch">Branch</label>
          <select
            type="text"
            id="branch"
            name="branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            onBlur={(e) => validateField("branch", e.target.value)}
            required
          >
             <option value="" disabled>Select Branch</option>
              <option value="CSIT">CSIT</option>
              <option value="CSE">CSE</option>
              <option value="CSE(AIML)">CSE(AIML)</option>
               <option value="CSE(DS)">CSE(DS)</option>
                <option value="CSE(HINDI)">CSE(HINDI)</option>
                 <option value="IT">IT</option>
                  <option value="EN">EN</option>
                   <option value="CIVIL">CIVIL</option>
                    <option value="MECHANICAL">MECHANICAL</option>
                    <option value="AIML">AIML</option>
                       <option value="ECE">ECE</option>
                    <option value="CS">CS</option>
                    
            </select>


          {errors.branch && <small className="error">{errors.branch}</small>}
        </div>
        <div className="input">
          <label htmlFor="domain">Domain</label>
          <select
            type="text"
            id="domain"
            name="domain"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            onBlur={(e) => validateField("domain", e.target.value)}
            required
          >
             <option value="" disabled>Select Domain</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="Web Developer">Web Developer</option>
              <option value="Designer">Designer</option>
            </select>


          {errors.domain && <small className="error">{errors.domain}</small>}
        </div>

        <div className="input">
          <label htmlFor="univRoll">University Roll no.</label>
          <input
            type="text"
            id="univRoll"
            name="univRoll"
            value={univRoll}
            onChange={(e) => setUnivRoll(e.target.value)}
            onBlur={(e) => validateField("univRoll", e.target.value)}
            required
          />
          {errors.univRoll && <small className="error">{errors.univRoll}</small>} 
        </div>

        <div className="input1">
          <div className="gender">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              required
            >
              <option value="" disabled>Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="scholar">
            <label htmlFor="scholar-type">Scholar</label>
            <select
              name="scholarType"
              value={scholarType}
              onChange={(e) => setScholarType(e.target.value)}
              required
            >
              <option value="" disabled>Select Scholar Type</option>
              <option value="day">Day Scholar</option>
              <option value="hostel">Hosteller</option>
            </select>
          </div>
        </div>

        <div className="input">
          <label htmlFor="student-number">Student Number</label>
          <input
            type="tel"
            name="studentNumber"
            value={studentNumber}
            onChange={(e) => setStudentNumber(e.target.value)}
            onBlur={(e) => validateField("studentNumber", e.target.value)}
            required
          />
         {errors.studentNumber && <small className="error">{errors.studentNumber}</small>}
        </div>

        <div className="input">
          <label htmlFor="email">College Email Id</label>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) => validateField("email", e.target.value)}
            required
          />
          {errors.email && <small className="error">{errors.email}</small>}
        </div>

        <div className="input">
          <label htmlFor="mobile">Mobile No</label>
          <input
            type="tel"
            name="mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            onBlur={(e) => validateField("mobile", e.target.value)}
            required
          />
          {errors.mobile && <small className="error">{errors.mobile}</small>}
        </div>
     <ReCAPTCHA
  key="register-recaptcha"
  ref={recaptchaRef}
  size="invisible"
  sitekey="6Lek_LArAAAAAL-QDhVKjDsb1wXQXaDxKmkiIpWZ"
  onChange={(token) => setCaptchaToken(token)}
/>
        
        {/* reCAPTCHA Privacy Notice */}
        <div style={{
          fontSize: '12px',
          color: '#999',
          textAlign: 'center',
          margin: '10px 0',
          lineHeight: '1.4'
        }}>
          This site is protected by reCAPTCHA and the Google{' '}
          <a 
            href="https://policies.google.com/privacy" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#9E4084', textDecoration: 'underline' }}
          >
            Privacy Policy
          </a>
          {' '}and{' '}
          <a 
            href="https://policies.google.com/terms" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#9E4084', textDecoration: 'underline' }}
          >
            Terms of Service
          </a>
          {' '}apply.
        </div>
     <button
          onClick={handleClick}
          type="submit"
          className={loading?"verifybtn1":"verifybtn"}
          disabled={loading}
        >
          {loading ? "Loading..." : "Register"}
        </button>
      </form>
     
    </div>
  );
};


export default Input;
