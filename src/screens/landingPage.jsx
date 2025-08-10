// LandingPage.jsx – SmartClaimSystem for RURA

import React, { useState } from "react";
import { LoginCpt, RegisterCpt, ThemeToggle } from "../components";
import { useTheme } from "../contexts/ThemeContext";
import {
  IssuesCloseOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  TeamOutlined,
  FileProtectOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  StarFilled,
} from "@ant-design/icons";
import { Button, Card, Row, Col } from "antd";

export default function LandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState(0); // 0: Login, 1: Register
  const { isDarkMode } = useTheme();

  const features = [
    {
      icon: <SafetyCertificateOutlined className="text-4xl text-blue-500" />,
      title: "Transparent Emergency Verification",
      description:
        "Ensure emergency claims are verified fairly and promptly through automated, traceable processes.",
    },
    {
      icon: <ThunderboltOutlined className="text-4xl text-yellow-500" />,
      title: "Accelerated Claim Handling",
      description:
        "Eliminate delays with real-time tracking, automated routing, and mobile support for faster resolution.",
    },
    {
      icon: <TeamOutlined className="text-4xl text-green-500" />,
      title: "Multi-Stakeholder Access",
      description:
        "Passengers, drivers, hospitals, and RURA admins interact seamlessly via tailored mobile and web portals.",
    },
    {
      icon: <FileProtectOutlined className="text-4xl text-purple-500" />,
      title: "Regulatory Compliance",
      description:
        "Designed specifically for RURA's operational goals, enabling better oversight and policy enforcement.",
    },
  ];

  const testimonials = [
    {
      name: "Jean Uwizeye",
      role: "RURA Transport Officer",
      content:
        "We now resolve complaints in half the time. It's improved transparency and trust across the board.",
      rating: 5,
    },
    {
      name: "Aline Mukamana",
      role: "Passenger",
      content:
        "The mobile app is simple. I reported my case and got a resolution in 24 hours.",
      rating: 5,
    },
    {
      name: "Eric Ntaganda",
      role: "Driver",
      content:
        "No more paper disputes. Submitting fines digitally has saved me days of travel.",
      rating: 5,
    },
  ];

  const handleGetStarted = () => {
    setShowAuth(true);
    setAuthMode(1);
  };

  const handleSignIn = () => {
    setShowAuth(true);
    setAuthMode(0);
  };

  if (showAuth) {
    return (
      <div
        className={`min-h-screen ${
          isDarkMode
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
            : "bg-gradient-to-br from-blue-50 via-white to-purple-50"
        } flex items-center justify-center p-4`}
      >
        <div
          className={`${
            isDarkMode
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-100"
          } p-8 w-full max-w-md shadow-2xl rounded-2xl border`}
        >
          <div className="flex flex-row gap-3 pb-6 items-center justify-center">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
              <IssuesCloseOutlined className="text-2xl text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SmartClaimSystem
            </span>
          </div>
          {authMode === 0 ? (
            <LoginCpt setSwitchState={setAuthMode} />
          ) : (
            <RegisterCpt setSwitchState={setAuthMode} />
          )}
          <div className="mt-6 text-center">
            <Button
              type="text"
              onClick={() => setShowAuth(false)}
              className="text-gray-500 hover:text-blue-600"
            >
              ← Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
      {/* Navigation */}
      <nav
        className={`fixed top-0 w-full ${
          isDarkMode
            ? "bg-gray-900/90 border-gray-700"
            : "bg-white/90 border-gray-100"
        } backdrop-blur-md z-50 border-b`}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <IssuesCloseOutlined className="text-xl text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb:hidden">
                SmartClaimSystem
              </span>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Button
                type="text"
                onClick={handleSignIn}
                className={`${
                  isDarkMode
                    ? "text-gray-300 hover:text-blue-400"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                Sign In
              </Button>
              <Button
                type="primary"
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-blue-500 to-purple-600 border-none hover:from-blue-600 hover:to-purple-700"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        className={`pt-32 pb-28 text-center px-4 ${
          isDarkMode
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
            : "bg-gradient-to-br from-blue-50 via-white to-purple-50"
        }`}
      >
        <h1 className="text-5xl md:text-6xl font-bold mb-4 animate-fadeInUp">
          <span className="animate-gradient bg-gradient-to-r from-blue-400 via-purple-600 to-blue-800 bg-clip-text text-transparent mb:text-3xl">
            Transforming Transport Claims in Rwanda
          </span>
        </h1>
        <p
          className={`md:text-2xl ${
            isDarkMode ? "text-gray-300" : "text-gray-600"
          } mb-8 max-w-3xl mx-auto animate-fadeInUp`}
        >
          SmartClaimSystem enhances RURA's transport regulation through
          efficient claim handling, emergency verification, and driver-passenger
          transparency.
        </p>
        <div className="flex sm:flex-row gap-4 justify-center items-center animate-fadeInUp">
          <Button
            type="primary"
            size="large"
            onClick={handleGetStarted}
            className="bg-gradient-to-r from-blue-400 to-purple-400 h-12 px-8 text-lg font-semibold"
            icon={<ArrowRightOutlined />}
          >
            Sign Up Now
          </Button>
          <Button
            size="large"
            onClick={handleSignIn}
            className="h-12 px-8 text-lg font-semibold border-2 border-gray-300 hover:border-blue-500 hover:text-blue-600"
          >
            Sign In
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className={`py-20 ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2
            className={`text-4xl font-bold mb-6 ${
              isDarkMode ? "text-white" : "text-gray-900"
            }  mb:text-3xl`}
          >
            Why SmartClaimSystem?
          </h2>
          <p
            className={`text-xl ${
              isDarkMode ? "text-gray-300" : "text-gray-600"
            } max-w-2xl mx-auto mb-12`}
          >
            Addressing inefficiencies and enabling digital transformation across
            Rwanda’s public transport regulation.
          </p>
          <Row gutter={[32, 32]}>
            {features.map((f, i) => (
              <Col xs={24} md={12} lg={6} key={i}>
                <Card className="h-full text-center shadow hover:shadow-lg transition">
                  <div className="mb-4">{f.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                  <p className="text-gray-600">{f.description}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 mb:text-3xl">
            What Users Say
          </h2>
          <Row gutter={[32, 32]}>
            {testimonials.map((t, i) => (
              <Col xs={24} md={8} key={i}>
                <Card className="shadow h-full">
                  <div className="mb-3">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <StarFilled key={j} className="text-yellow-400" />
                    ))}
                  </div>
                  <p className="italic text-gray-600">“{t.content}”</p>
                  <div className="mt-4 font-bold text-gray-800">{t.name}</div>
                  <div className="text-sm text-gray-500">{t.role}</div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-50 dark:bg-gray-800 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-4xl font-bold mb-6 mb:text-3xl">
            Ready to modernize transport compliance?
          </h2>
          <p className="text-lg text-gray-600 mb-6">
            With SmartClaimSystem, RURA enhances fairness, transparency, and
            responsiveness in Rwanda's transport sector.
          </p>
          <Button
            type="primary"
            size="large"
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-12 px-10 font-semibold"
            icon={<CheckCircleOutlined />}
            onClick={handleGetStarted}
          >
            Get Started Now
          </Button>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
              <IssuesCloseOutlined className="text-xl text-white" />
            </div>
            <span className="text-xl font-bold">SmartClaimSystem</span>
          </div>
          <div className="text-gray-400 mt-4 md:mt-0">
            © 2024 SmartClaimSystem • Powered by React & Node.js
          </div>
        </div>
      </footer>
    </div>
  );
}
