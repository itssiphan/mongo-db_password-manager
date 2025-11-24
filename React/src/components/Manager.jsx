import { useState, useEffect, useMemo, useRef } from 'react';
import { ToastContainer, toast } from 'react-toastify';

const Manager = () => {
    const [form, setForm] = useState({site: "", username: "", password: ""});
    const [editingForm, setEditingForm] = useState([]);
    const [passwordsArray, setPasswordsArray] = useState([]);
    const [showAllPasswords, setShowAllPasswords] = useState(false);
    const eyeRef = useRef();
    const lockRef = useRef();
    const inputPasswordRef = useRef("text");

    function managePasswords(action = "get", credentialData) {
      if (action === "get") {
        return fetch("http://localhost:3000")
          .then(res => res.json())
      }
      else if (action === "add") {
        return fetch("http://localhost:3000", {
          method: "POST",
          headers: { "Content-Type": "application/json"},
          body: JSON.stringify(credentialData)
        })
        .then(res => res.json())
      }
      if (action === "edit") {
        return fetch("http://localhost:3000/edit-password", {
          method: "PUT",
          headers: { "Content-Type": "application/json"},
          body: JSON.stringify(credentialData)
        })
        .then(res => res.json())
      }
      else if (action === "delete") {
        return fetch(`http://localhost:3000/password-delete/${credentialData}`, {method: "DELETE"})
          .then(res => res.json())
      }
      else if (action === "clear") {
        if (confirm("Are you sure you want to delete all passwords..?")) {
          return fetch("http://localhost:3000/clear-database", {method: "DELETE"})
            .then(req => req.json())
            .then((result)=> {
              console.log("All passwords deleted:", result)
              setPasswordsArray([])
              toast.success("All passwords deleted")
            })
            .catch((error) => {
              console.log("Clear database failed!", error)
              throw error;
            })
        }
      }
      else if (action === "edit") {
        return fetch("http://localhost:3000/password-edit", {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(credentialData)
          })
          .then(res => res.json())
      }
    }

    useMemo(() => 
      managePasswords()
        .then((result) => {
          console.log("Found passwords:", result)
          setPasswordsArray(result.data)
        })
        .catch((error) => {
          setPasswordsArray([])
          console.log("Failed to fetch passwords", error)
        })
    , [])

    const showPassword = (isRef) => {
      if (isRef && eyeRef.current.src.includes("icons/eye.png")) {
        eyeRef.current.src = "icons/eyecross.png"
        inputPasswordRef.current.type = "password"
      } else if(isRef && eyeRef.current.src.includes("icons/eyecross.png")) {
        eyeRef.current.src = "icons/eye.png"
        inputPasswordRef.current.type = "text"
      } 
       else if(!isRef && lockRef.current.src.includes("icons/lock.svg")) {
        lockRef.current.src = "icons/unlock.svg" 
        setShowAllPasswords(true)
      } else {
        lockRef.current.src = "icons/lock.svg"
        setShowAllPasswords(false)
      }
    };

    const savePassword = ({e, type="add"}) => {
      e.preventDefault()

      if (form.site.trim() === "" || form.username.trim() === "" || form.password.trim() === "") {
        toast.warn("Something is wrong invalid input")
        return;
      }

      if (type === "edit") {
        console.log("form", form)
          .then((result) => {
            console.log("Password edited:", result.data)
            const updatedArray = passwordsArray.map(item => {
              item._id === form.id ? result.data : item
            })
            setPasswordsArray(updatedArray);
            setForm({site: "", username: "", password: ""})
            toast.success("Password edited")
          })
          .catch((error) => {
            console.log("Failed to edit password", error)
            toast.error("Failed to edit password")
          })
        return;
      }

      managePasswords("add", form)
        .then((result) => {
          console.log("Password saved successfully:", result.data)
          setPasswordsArray([...passwordsArray, {...form, _id: result.data._id}])
          setForm({...form, site: "", username: "", password: ""})
          toast.success("Password saved successfully")
        })
        .catch((error) => {
          console.log("Failed to save password", error)
          toast.error("Failed to save password")
        })
    };

    const handleChange = (e) => {
      setForm({...form, [e.target.name]: e.target.value})
    };

    const copyText = (text) => {
      navigator.clipboard.writeText(text)
      toast.success("Copied to clipboard")
    };

    const deletePassword = (id) => {
      if (confirm("Do you really want to delete this passaword..?")) {
        managePasswords("delete", id)
          .then((data) => {
              console.log("Password deleted:", data)
              setPasswordsArray(passwordsArray.filter(item => item._id !== id))
              toast.success("Password deleted")
          })
          .catch((error) => {
            console.log("Password delete failed:", error)
          })
      }
    };

     return (
      <>
        <ToastContainer
          position="top-right"
          autoClose={2500}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        <div className="absolute inset-0 -z-10 h-full w-full bg-green-50 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] overflow-hidden">
          <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-green-400 opacity-20 blur-[100px]"></div>
        </div>

        <div className="p-3 min-h-[88.2vh] overflow-hidden">
          <h1 className="text-4xl font-bold text-center">
            <span className="text-green-500">&lt;</span>
            Pass<span className="text-green-500">MAN/&gt;</span>
          </h1>
          <p className="text-green-900 text-lg text-center">Your own Password Manager</p>

          <form onSubmit={(e) => savePassword({ e, type: form._id ? "edit" : "add" })} className="flex flex-col p-4 gap-8 items-center text-black">

          <input
            name="site"
            placeholder="Enter website URL"
            className="rounded-full border border-green-500 w-full p-4 py-2"
            type="text"
            value={form.site}
            onChange={handleChange}
          />

          <div className="flex flex-col md:flex-row w-full justify-between gap-8">

            <input
              name="username"
              placeholder="Enter Username"
              className="rounded-full border border-green-500 w-full p-4 py-2"
              type="text"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
            />

            <div className="relative w-full">
              <input
                ref={inputPasswordRef}
                name="password"
                placeholder="Enter Password"
                className="rounded-full pr-8 border border-green-500 w-full p-4 py-2"
                type={inputPasswordRef}
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
             <img onClick={()=> showPassword(true)} ref={eyeRef} className="p-1 cursor-pointer absolute top-0 bottom-0 right-2 self-center" width={26} src="icons/eye.png" alt="eye svg" />
            </div>

          </div>

          <button className="flex justify-center cursor-pointer items-center gap-2 bg-green-600 hover:bg-green-700 rounded-full px-8 py-2 w-fit border border-green-900">
            Save
          </button>
        </form>

          <div className="passwords">
              <div className="flex items-center justify-between py-4">
                <h2 className="font-bold text-2xl">Your Passwords</h2>
                <button onClick={()=> managePasswords("clear")} className="text-red-500 text-md cursor-pointer font-semibold hover:underline mr-5 relative top-2">Clear all</button>
              </div>

              <div className="overflow-x-auto w-full rounded-md">
                {passwordsArray.length === 0 ?
                 <div>No passwords to show</div> :
                 <table className="table-auto w-full min-w-[650px] rounded-md overflow-hidden shadow-lg">
                  <thead className="bg-green-800 text-white">
                    <tr>
                      <th className="py-3 text-center">Website</th>
                      <th className="py-3 text-center">Username</th>
                      <th className="flex justify-center items-center gap-2 py-3 text-center">
                        <p>Password</p>
                        <img onClick={()=> showPassword(false)} ref={lockRef} className="cursor-pointer" width="20px" src="/icons/lock.svg" alt="lock svg" />
                      </th>
                      <th className="py-3 text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody className="bg-green-100 divide-y divide-green-300">
                    {passwordsArray.map((item, index) => (
                      <tr key={item._id} className="hover:bg-green-200 transition">

                        <td className="text-left py-3 px-4 max-w-[200px] truncate">
                          <div className="flex justify-start items-center">
                            <a href={item.site} 
                              className="underline flex-1 truncate flex-1 underline-offset-2 hover:text-green-700 block transition"
                              target="_blank">
                              {item.site}
                            </a>
                            <CopyIcon onClick={()=> copyText(item.site)} />
                          </div>
                        </td>

                        <td className="text-center py-3 px-4 max-w-[160px]">
                          <div className="flex justify-center items-center">
                            <span className="flex-1 truncate">{item.username}</span>
                            <CopyIcon onClick={()=> copyText(item.username)} />
                          </div>
                        </td>

                        <td className="text-center py-3 px-4 max-w-[120px]">
                          <div className="flex justify-center items-center">
                            <span className="flex-1 truncate">{showAllPasswords ? item.password : "•".repeat(String(item.password).length)}</span>
                            <CopyIcon onClick={()=> copyText(item.password)} />
                          </div>
                        </td>

                        <td className="text-center py-3 px-4 space-x-3">
                          <button onClick={()=> setForm(item)} className="p-2 transition hover:scale-110 cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" height="19px" viewBox="0 -960 960 960" width="19px" className="fill-blue-500 hover:fill-blue-700 transition">
                              <path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"/>
                            </svg>
                          </button>

                          <button onClick={()=> deletePassword(item._id)} className="p-2 transition hover:scale-110 cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" className="fill-red-500 hover:fill-red-700 transition" height="22px" viewBox="0 -960 960 960" width="22px" fill="#e3e3e3">
                              <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/>
                            </svg>
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
                }
              </div>
            
          </div>
        </div>
      </>
    );
}

const CopyIcon = ({ onClick }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16px" height="16px" fill="currentColor" className="text-gray-500 hover:text-gray-900 hover:scale-105" onClick={onClick} viewBox="0 0 16 16">
    <path d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z" />
  </svg>
);

export default Manager;