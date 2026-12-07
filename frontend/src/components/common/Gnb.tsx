import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router-dom";
import styled from "styled-components";
import LoginControl from "./LoginControl";
import { UseModalStore, useUserStore } from "@/store/userStore";

const MenuBtn = styled.button`
  display: none;
  cursor: pointer;
  @media (max-width: 1024px) {
    padding: 0;
    margin: 0;
    border: none;
    background-color: white;
    display: block;
    width: 40px;
    height: 40px;
    position: fixed;
    top: 15px;
    right: 10px;
    svg {
      width: 30px;
      height: 30px;
    }
  }
`;

const Nav = styled.nav<{ $isOpen: boolean }>`
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #dddddd;
  @media (max-width: 1024px) {
    right: ${(props) => (props.$isOpen ? "0" : "-100%")};
    transition-duration: 500ms;
    width: 70vw;
    flex-direction: column;
    position: fixed;
    top: 70px;
    z-index: 90;
    background-color: white;
    height: calc(100vh - 70px);
    box-shadow: -2px 4px 8px rgb(0 0 0 / 39%);
  }
`;
const Ul = styled.ul`
  display: flex;
  @media (max-width: 1024px) {
    flex-direction: column;
    margin-top: 40px;
  }

  a {
    text-decoration: none;
    color: #111111;
    display: block;
    padding: 20px 20px;
    white-space: nowrap;
  }

  .active {
    font-weight: 600;
    color: #49b736;
    border-bottom: 2px solid #49b736;
  }
`;

export default function Gnb() {
  const { t } = useTranslation();
  const { role } = useUserStore();
  const { isMenuOpen, setIsMenuOpen } = UseModalStore();
  const navItems = [
    { to: "/", label: "Home" },
    { to: "about", label: "About" },
    { to: "schools", label: t("nav.schools") },
    { to: "news", label: t("nav.news") },
    { to: "questions", label: t("nav.questions") },
    { to: "reservation", label: t("nav.reservation") },
    { to: "gallery", label: t("nav.gallery") },
    { to: "location", label: t("nav.location") },
    // { to: "adminReservation", label: "예약관리" },
  ];

  const handleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  return (
    <Nav $isOpen={isMenuOpen}>
      <MenuBtn onClick={handleMenu}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="currentColor"
          className="bi bi-list"
          viewBox="0 0 16 16"
        >
          <path
            fillRule="evenodd"
            d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
          />
        </svg>
      </MenuBtn>
      <Ul>
        {navItems.map((item) => (
          <li key={item.to} onClick={handleMenu}>
            <NavLink
              to={item.to}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {item.label}
            </NavLink>
          </li>
        ))}
        {role === "admin" && (
          <li onClick={handleMenu}>
            <NavLink to="adminReservation">{t("nav.adminReservation")}</NavLink>
          </li>
        )}
      </Ul>
      <LoginControl />
    </Nav>
  );
}
