import React from "react";
import "../styles/sidebar.css";

function Sidebar({
    page,
    setPage,
    sidebarOpen,
    setSidebarOpen
}) {

    const menu = [

        {
            title:"Dashboard",
            key:"dashboard",
            icon:"🏠"
        },

        {
            title:"Live Monitor",
            key:"live",
            icon:"📡"
        },

        {
            title:"CyberGPT",
            key:"cybergpt",
            icon:"🤖"
        },

        {
            title:"Reports",
            key:"reports",
            icon:"📄"
        },

        {
            title:"History",
            key:"history",
            icon:"📜"
        },

        {
            title:"Profile",
            key:"profile",
            icon:"👤"
        }

    ];

    return(

<>
<div
className={`sidebar ${
sidebarOpen ? "open" : ""
}`}
>

<div className="sidebar-logo">

🛡 Cyber Sentinel

</div>

<p className="sidebar-version">
Version 2.0
</p>

{
menu.map(item=>(

<button

key={item.key}

className={
page===item.key
?
"menu-button active"
:
"menu-button"
}

onClick={()=>{

setPage(item.key);

if(window.innerWidth<900){

setSidebarOpen(false);

}

}}

>

<span>{item.icon}</span>

<span>{item.title}</span>

</button>

))
}

</div>

{
sidebarOpen && (

<div

className="sidebar-overlay"

onClick={()=>setSidebarOpen(false)}

/>

)

}

</>

);

}

export default Sidebar;