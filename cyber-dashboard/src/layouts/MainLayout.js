import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import "./MainLayout.css";
import "../styles/layout.css";

function MainLayout({

    page,

    setPage,

    children

}) {

    const [sidebarOpen, setSidebarOpen] = useState(
        window.innerWidth > 768
    );

    const [mobile, setMobile] = useState(
        window.innerWidth <= 768
    );

    useEffect(() => {

        const handleResize = () => {

            const isMobile =
                window.innerWidth <= 768;

            setMobile(isMobile);

            if (!isMobile) {

                setSidebarOpen(true);

            } else {

                setSidebarOpen(false);

            }

        };

        window.addEventListener(
            "resize",
            handleResize
        );

        return () =>
            window.removeEventListener(
                "resize",
                handleResize
            );

    }, []);

    return (

        <div className="layout">

            {/* Mobile Overlay */}

            {
                mobile &&
                sidebarOpen && (

                    <div
                        className="overlay"
                        onClick={() =>
                            setSidebarOpen(false)
                        }
                    />

                )
            }

            {/* Sidebar */}

            <Sidebar

                page={page}

                setPage={(newPage) => {

                    setPage(newPage);

                    if (mobile) {

                        setSidebarOpen(false);

                    }

                }}

                sidebarOpen={sidebarOpen}

                setSidebarOpen={setSidebarOpen}

            />

            {/* Main Content */}

            <div className="content">

                {/* Top Bar */}

                <header className="topbar">

                    {
                        mobile && (

                            <button

                                className="hamburger"

                                onClick={() =>
                                    setSidebarOpen(true)
                                }

                            >

                                ☰

                            </button>

                        )
                    }

                    <h2>

                        🛡 Cyber Sentinel AI

                    </h2>

                </header>

                {/* Page */}

                <div className="page-content">

                    {children}

                </div>

            </div>

        </div>

    );

}

export default MainLayout;