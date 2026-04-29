package com.rankwell.admin.config;

import java.security.Key;
import java.util.Date;
import java.util.function.Function;

import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;

@Component
public class JwtUtil {

	 @Value("${jwt.secret}")
	 private String secretKey;

	 /**
	  * Allow small clock drift between client/server machines.
	  */
	 private static final long ALLOWED_CLOCK_SKEW_SECONDS = 300; // 5 minutes
	 
	 
    private Key getSigningKey() {
    	 byte[] keyBytes = secretKey.getBytes();
         return new SecretKeySpec(keyBytes, SignatureAlgorithm.HS256.getJcaName());
    }

    public String generateToken(String email, String role) {
        return Jwts.builder()
                .setSubject(email)
                .claim("role", role)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10)) // 10 hours
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
    	try {
	        Claims claims = Jwts.parserBuilder()
	                .setSigningKey(getSigningKey())
	                .setAllowedClockSkewSeconds(ALLOWED_CLOCK_SKEW_SECONDS)
	                .build()
	                .parseClaimsJws(token)
	                .getBody();
	        return claimsResolver.apply(claims);
    	} catch (ExpiredJwtException e) {
    		throw e;
    	} catch (JwtException e) {
    		throw e;
    	}
    }

    public boolean validateToken(String token, String email) {
        return email.equals(extractEmail(token)) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractClaim(token, Claims::getExpiration).before(new Date());
    }
}
