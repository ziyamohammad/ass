
import './App.css';
import Input from './components/Input';
import { BrowserRouter as Router,Route,Routes } from 'react-router';
import Verification from './components/Verification';
import { ToastContainer } from 'react-toastify';
import { useState } from 'react';
import Finalpage from './components/Finalpage';

function App() {
  const[useremail,setUserEmail]=useState();
  const handleevent=(email)=>{
    setUserEmail(email);
  }
  return (
    <Router>
    <div className="Main">
      <div className="logo">
        <img src="./new logo.png" alt="/" height="100%" width="100%"/>
        {/* <div className="top-right">
          <img src="./top-right.png" alt=""  height="100%" width="100%"/>
        </div>
         <div className="bottom-right">
          <img src="./bottom-right.png" alt="" height="100%" width="100%" />
        </div>
        <div className="top-left">
          <img src="./top-left.png" alt="" height="100%" width="100%" />
        </div>
         <div className="top-left-ball">
          <img src="./top-left-ball.png" alt="" height="100%" width="100%" />
        </div>
        <div className="top-left-ball2">
          <img src="./top-left-ball2.png" alt="" height="100%" width="100%" />
        </div>
         <div className="bottom-left">
          <img src="./bottom-left.png" alt="" height="100%" width="100%" />
        </div>
         <div className="bottom-left-ball">
          <img src="./bottom-left-ball.png" alt="" height="100%" width="100%" />
        </div>
         <div className="bottom-left-ball2">
          <img src="./bottom-left-ball2.png" alt="" height="100%" width="100%" />
        </div>  */}
      </div>
      <h1>THE TURING TEST'25</h1>
      <Routes>
      <Route path ="/" element={<Input  handleevent={handleevent}/>}/>
       <Route path ="/Verify" element={ <Verification useremail={useremail} />}/>
        <Route path ="/Finalpage" element={ <Finalpage />}/>
     
      </Routes>
       <ToastContainer position="top-right" autoClose={3000} />
 <div className="query">
      <span>For Any Query</span>
      <span className="number">
       <span className="quadname">Arpit<p> 9559983740</p></span> 
         <span className="quadname1">Ziya<p>    6387034769</p></span>
      </span>
</div>
    
    </div>
    </Router>
  );
}

export default App;
