package com.skillswap.controller;

import com.skillswap.dto.CommonDtos.UserSkill;
import com.skillswap.dto.SkillDtos.*;
import com.skillswap.service.MySkillService;
import com.skillswap.util.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/my-skills")
@Tag(name = "My Skills")
public class MySkillController {
    private final MySkillService service;
    public MySkillController(MySkillService service) { this.service = service; }

    @GetMapping
    public MySkillsResponse mine() { return service.mine(CurrentUser.id()); }

    @PostMapping("/teach")
    @ResponseStatus(HttpStatus.CREATED)
    public UserSkill addTeach(@Valid @RequestBody AddTeachSkillRequest r) { return service.addTeach(CurrentUser.id(), r); }

    @PostMapping("/learn")
    @ResponseStatus(HttpStatus.CREATED)
    public UserSkill addLearn(@Valid @RequestBody AddLearnSkillRequest r) { return service.addLearn(CurrentUser.id(), r); }

    @PutMapping("/teach/{id}")
    public UserSkill updateTeach(@PathVariable Long id, @Valid @RequestBody UpdateTeachSkillRequest r) { return service.updateTeach(CurrentUser.id(), id, r); }

    @PutMapping("/learn/{id}")
    public UserSkill updateLearn(@PathVariable Long id, @Valid @RequestBody UpdateLearnSkillRequest r) { return service.updateLearn(CurrentUser.id(), id, r); }

    @DeleteMapping("/teach/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTeach(@PathVariable Long id) { service.deleteTeach(CurrentUser.id(), id); }

    @DeleteMapping("/learn/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLearn(@PathVariable Long id) { service.deleteLearn(CurrentUser.id(), id); }
}
