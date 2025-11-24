import React from 'react'

const Navbar = () => {
    return (
        <nav className='bg-slate-800 text-white overflow-hidden'>
            <div className="mycontainer flex justify-between items-center px-4 py-5 h-14">

                <div className="logo font-bold text-white text-2xl">
                    <span className='text-green-500'> &lt;</span>
                    <span>Pass</span><span className='text-green-500'>MAN/&gt;</span>
                    </div>
                {/* <ul>
                    <li className='flex gap-4 '>
                        <a className='hover:font-bold' href='/'>Home</a>
                        <a className='hover:font-bold' href='#'>About</a>
                        <a className='hover:font-bold' href='#'>Contact</a>
                    </li>
                </ul> */}
                <button onClick={() => window.location.href = "https://github.com/itssiphan/local-password_manager"} className='text-white bg-green-700 hover:bg-green-800 my-5 mx-2 rounded-full md:rounded-lg flex justify-between items-center overflow-hidden cursor-pointer'> 
                    <img className='invert  w-11 p-2 md:pl-3' src="/icons/github.svg" alt="github logo" />
                    <span className='font-bold pr-3 hidden md:inline'>GitHub</span>
                </button>
            </div>
        </nav>
    )
}

export default Navbar
