package com.csit321G3.powertres.role.user.administrator.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.csit321G3.powertres.role.user.administrator.dto.AdminDashboardResponse;
import com.csit321G3.powertres.role.user.administrator.dto.AdminUserResponse;
import com.csit321G3.powertres.role.user.administrator.entity.AdminEntity;
import com.csit321G3.powertres.role.user.administrator.service.AdminDashboardService;
import com.csit321G3.powertres.role.user.administrator.service.AdminService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    AdminService aserv;

    @Autowired
    AdminDashboardService adashboard;

    public AdminController() {
        // TODO Auto-generated constructor stub
    }

    // admin dashboard page: totals, subject averages, latest attempts
    @GetMapping("/getDashboard")
    public AdminDashboardResponse getDashboard() {
        return adashboard.getDashboard();
    }

    // admin users page: students, teachers and admins in one list
    @GetMapping("/getUsers")
    public List<AdminUserResponse> getUsers() {
        return adashboard.getUsers();
    }

    //C-create(POST)
    @PostMapping("/postNewAdmin")
    public AdminEntity postAdmin(@RequestBody AdminEntity admin) {
        return aserv.postAdmin(admin);
    }

    //R-read(GET)
    @GetMapping("/getAllAdmin")
    public List<AdminEntity> getAllAdmins() {
        return aserv.getAllAdmins();
    }

    //U-update(PUT)
    @PutMapping("/putAdmin")
    public AdminEntity putAdmin(@RequestParam int id, @RequestBody AdminEntity newAdminDetails) {
        return aserv.putAdmin(id, newAdminDetails);
    }

    //D-delete(DELETE)
    @DeleteMapping("/deleteAdmin/{id}")
    public String deleteAdmin(@PathVariable int id) {
        return aserv.deleteAdmin(id);
    }
}