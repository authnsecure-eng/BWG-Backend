package com.pcmc.bwg.security;

import com.pcmc.bwg.config.AadhaarProperties;
import com.pcmc.bwg.config.JwtProperties;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.util.Arrays;

/**
 * Verifies critical cryptographic secrets are not left on default placeholders in production.
 */
@Component
public class SecurityStartupValidator {

    private static final Logger log = LoggerFactory.getLogger(SecurityStartupValidator.class);

    private final Environment environment;
    private final JwtProperties jwtProperties;
    private final AadhaarProperties aadhaarProperties;

    public SecurityStartupValidator(Environment environment,
                                    JwtProperties jwtProperties,
                                    AadhaarProperties aadhaarProperties) {
        this.environment = environment;
        this.jwtProperties = jwtProperties;
        this.aadhaarProperties = aadhaarProperties;
    }

    @PostConstruct
    public void validate() {
        boolean isProd = Arrays.asList(environment.getActiveProfiles()).contains("prod");
        boolean defaultJwt = jwtProperties.getSecret() != null && jwtProperties.getSecret().startsWith("CHANGE_ME");
        boolean defaultAadhaar = aadhaarProperties.getEncryptionKey() != null
                && aadhaarProperties.getEncryptionKey().startsWith("CHANGE_ME");

        if (isProd && (defaultJwt || defaultAadhaar)) {
            throw new IllegalStateException(
                    "Production startup blocked: JWT_SECRET and AADHAAR_ENCRYPTION_KEY must be overridden from default CHANGE_ME values.");
        }
        if (defaultJwt || defaultAadhaar) {
            log.warn("SECURITY WARNING: Default placeholder secrets are active. Override JWT_SECRET and AADHAAR_ENCRYPTION_KEY before deploying to production.");
        }
    }
}
