package com.RankwellClient.Controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import com.RankwellClient.dto.CareerRequestDto;
import com.RankwellClient.entity.Careers;
import com.RankwellClient.services.CareersService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import com.RankwellClient.services.CareerArchiveService;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.Map;
import java.util.HashMap;
import com.RankwellClient.Exception.AlreadyAppliedException;


   

@RestController
@RequestMapping("/careers")
public class CareersController {

    @Autowired
    private CareerArchiveService careerArchiveService;

    private final CareersService careersService;  

    public CareersController(CareersService careersService){
        this.careersService = careersService;   
     }

    
     @PostMapping(value="/apply", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
     public ResponseEntity<?> createCareer(@RequestPart("data")  CareerRequestDto request,
                                                 @RequestPart(value="resume",required = false) MultipartFile resumeFile,
                                                 @RequestPart(value="video",required = false) MultipartFile videoFile ){
             try{
                Careers saved = careersService.createCareer(request, resumeFile,videoFile);
                return ResponseEntity.ok(saved);
             }catch (AlreadyAppliedException ex){
            // Build structured response if user already applied//
                Map<String, Object> response = new HashMap<>();
                response.put("message", ex.getMessage());
                response.put("appliedOn", ex.getAppliedOn());
                response.put("status", 409);
             return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }
     
     }

     @PutMapping("/archive/{id}")
     public ResponseEntity<String> archive(@PathVariable Long id){
              careerArchiveService.archiveCareer(id);
          return ResponseEntity.status(HttpStatus.OK).body("Applicant Archived successfully");
       }
 }

