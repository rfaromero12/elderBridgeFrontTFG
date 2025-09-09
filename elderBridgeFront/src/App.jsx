import { Route,Routes,BrowserRouter } from "react-router-dom";
import './App.css'
import { UserProvider } from "./context/UserContext";

//User
import Login from "./components/User/Login";
import EditProfile from "./components/User/EditProfile";
import LogOut from "./components/User/LogOut";
import UserProfile from "./components/User/UserProfile";
import RecoverPassword from "./components/User/RecoverPassword";
import RegisterUser from "./components/User/RegisterUser";

//Files
import UploadFile from "./components/Files/UploadFile";
import ShowAvailableFiles from "./components/Files/ShowAvailableFiles";

//Society
import SubSociety from "./components/Society/SubSociety";
import CreateSociety from "./components/Society/CreateSociety";
import SocietyDetails from "./components/Society/SocietyDetails";
import ShowAvailablesSociety from "./components/Society/ShowAvailablesSociety";
import EditSociety from "./components/Society/EditSociety";
import MySociety from "./components/Society/MySociety";

//Event
import CreatedEvent from "./components/EventD/CreatedEvent";
import SubEvents from "./components/EventD/SubEvents";
import CreateEvent from "./components/EventD/CreateEvent";
import EventDetails from "./components/EventD/EventDetails";
import EditEvent from "./components/EventD/EditEvent";
import SocietyEvents from "./components/EventD/SocietyEvents";

//Otros componentes
import ErrorAuth from "./components/CommonsComponents/ErrorAuth";
import Dashboard from "./components/CommonsComponents/Dashboard";
import BannerMenu from "./components/CommonsComponents/BannerMenu";
import ProtectedRoute from "./components/CommonsComponents/ProtectedRoute";


function App() {
  return (
      <UserProvider>
      <BrowserRouter>
      <BannerMenu></BannerMenu>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<RegisterUser/>} />
        <Route path="/logOut" element={<LogOut/>} />
        <Route path="/recoverPassword" element={<RecoverPassword />} />

        <Route path="/userProfile" element={ <ProtectedRoute> <UserProfile/> </ProtectedRoute>} />
        <Route path="/editProfile" element={ <ProtectedRoute> <EditProfile/> </ProtectedRoute>} />

        <Route path="/showAvailableFiles/:idSociety" element={ <ProtectedRoute> <ShowAvailableFiles /> </ProtectedRoute>} />
        <Route path="/uploadFile/:idSociety" element={ <ProtectedRoute> <UploadFile /> </ProtectedRoute>} />
        
        <Route path="/showAvailablesSociety" element={ <ProtectedRoute> <ShowAvailablesSociety /> </ProtectedRoute>} />
        <Route path="/subSociety" element={ <ProtectedRoute> <SubSociety/> </ProtectedRoute>} />
        <Route path="/mySociety" element={ <ProtectedRoute> <MySociety /> </ProtectedRoute>} />
        <Route path="/createSociety" element={ <ProtectedRoute> <CreateSociety/> </ProtectedRoute>} />
        <Route path="/societyDetails/:idSociety" element={ <ProtectedRoute> <SocietyDetails /> </ProtectedRoute>} />
        <Route path="/editSociety/:idSociety" element={ <ProtectedRoute> <EditSociety /> </ProtectedRoute>} />

        <Route path="/error-auth" element={<ErrorAuth />} />
        <Route path="/dashboard" element={ <ProtectedRoute> <Dashboard/> </ProtectedRoute>} />


        <Route path="/createdEvent" element={ <ProtectedRoute> <CreatedEvent/> </ProtectedRoute>} />
        <Route path="/createEvent" element={ <ProtectedRoute> <CreateEvent /> </ProtectedRoute>} />
        <Route path="/createEvent/:idSociety" element={ <ProtectedRoute> <CreateEvent /> </ProtectedRoute>} />
        <Route path="/societyEvents/:idSociety" element={ <ProtectedRoute> <SocietyEvents /> </ProtectedRoute>} />
        <Route path="/eventDetails/:idEvent" element={ <ProtectedRoute> <EventDetails /> </ProtectedRoute>} />
        <Route path="/editEvent/:idEvent" element={ <ProtectedRoute> <EditEvent /> </ProtectedRoute>} />
        <Route path="/subEvent" element={ <ProtectedRoute> <SubEvents /> </ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
   </UserProvider>
  )
}

export default App
