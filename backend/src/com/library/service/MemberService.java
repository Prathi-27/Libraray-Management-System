package com.library.service;

import com.library.dao.MemberDAO;
import com.library.model.Member;

import java.sql.Date;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

public class MemberService {
    private final MemberDAO memberDAO = new MemberDAO();

    public List<Member> getAllMembers(String search, String department) throws SQLException {
        return memberDAO.findAll(search, department);
    }

    public Member getMemberById(int id) throws SQLException {
        Member member = memberDAO.findById(id);
        if (member == null) {
            throw new IllegalArgumentException("Member with ID " + id + " not found.");
        }
        return member;
    }

    public Member addMember(Member member) throws SQLException {
        validateMember(member);

        Member existing = memberDAO.findByEmail(member.getEmail());
        if (existing != null) {
            throw new IllegalArgumentException("Member with email '" + member.getEmail() + "' already exists.");
        }

        if (member.getRegistrationDate() == null) {
            member.setRegistrationDate(Date.valueOf(LocalDate.now()));
        }
        if (member.getStatus() == null) {
            member.setStatus("ACTIVE");
        }

        boolean success = memberDAO.insert(member);
        if (!success) {
            throw new RuntimeException("Failed to register member.");
        }
        return member;
    }

    public Member updateMember(int id, Member member) throws SQLException {
        member.setId(id);
        validateMember(member);

        Member existingWithEmail = memberDAO.findByEmail(member.getEmail());
        if (existingWithEmail != null && existingWithEmail.getId() != id) {
            throw new IllegalArgumentException("Another member with email '" + member.getEmail() + "' already exists.");
        }

        boolean success = memberDAO.update(member);
        if (!success) {
            throw new RuntimeException("Failed to update member.");
        }
        return member;
    }

    public void deleteMember(int id) throws SQLException {
        Member existing = memberDAO.findById(id);
        if (existing == null) {
            throw new IllegalArgumentException("Member with ID " + id + " not found.");
        }
        boolean success = memberDAO.delete(id);
        if (!success) {
            throw new RuntimeException("Cannot delete member. Member has active or past borrowing records.");
        }
    }

    private void validateMember(Member member) {
        if (member.getFullName() == null || member.getFullName().trim().isEmpty()) {
            throw new IllegalArgumentException("Member full name is required.");
        }
        if (member.getEmail() == null || !member.getEmail().matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new IllegalArgumentException("A valid email address is required.");
        }
        if (member.getPhone() == null || member.getPhone().trim().isEmpty()) {
            throw new IllegalArgumentException("Phone number is required.");
        }
        if (member.getDepartment() == null || member.getDepartment().trim().isEmpty()) {
            throw new IllegalArgumentException("Department is required.");
        }
        if (member.getCourse() == null || member.getCourse().trim().isEmpty()) {
            throw new IllegalArgumentException("Course is required.");
        }
        if (member.getYear() == null || member.getYear().trim().isEmpty()) {
            throw new IllegalArgumentException("Academic year is required.");
        }
    }
}
