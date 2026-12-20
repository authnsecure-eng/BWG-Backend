package com.pcmc.bwg.service;

import com.pcmc.bwg.dto.SurveyCreateRequest;
import com.pcmc.bwg.exception.ConflictException;
import com.pcmc.bwg.repository.SurveyRepository;
import com.pcmc.bwg.repository.SurveyWasteVisitRepository;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Proxy;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.junit.jupiter.api.Assertions.*;

class SurveyServiceDuplicateTest {

    @Test
    void createSurvey_throwsConflict_whenSocietyZoneWardElectoralWardMatch() {
        AtomicBoolean saved = new AtomicBoolean(false);
        SurveyRepository repo = (SurveyRepository) Proxy.newProxyInstance(
                SurveyRepository.class.getClassLoader(),
                new Class[]{SurveyRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findById" -> Optional.empty();
                    case "existsDuplicateSociety" -> true;
                    case "save" -> {
                        saved.set(true);
                        yield null;
                    }
                    default -> null;
                }
        );

        SurveyService surveyService = new SurveyService(repo, (SurveyWasteVisitRepository) null, null, null);

        SurveyCreateRequest req = new SurveyCreateRequest();
        req.setCategory("residential");
        req.setSocietyName("Sun City Society");
        req.setEstablishmentName("Sun City Society");
        req.setZone("Zone A");
        req.setWard("Ward 1 - Akurdi");
        req.setElectoralWard("Electoral Ward 5");

        ConflictException ex = assertThrows(
                ConflictException.class,
                () -> surveyService.createSurvey(req, 1L, false)
        );
        assertTrue(ex.getMessage().contains("Sun City Society"));
        assertFalse(saved.get(), "Survey should not be saved on duplicate");
    }

    @Test
    void isDuplicateSociety_returnsFalse_whenRequiredFieldsMissing() {
        AtomicBoolean repoCalled = new AtomicBoolean(false);
        SurveyRepository repo = (SurveyRepository) Proxy.newProxyInstance(
                SurveyRepository.class.getClassLoader(),
                new Class[]{SurveyRepository.class},
                (proxy, method, args) -> {
                    repoCalled.set(true);
                    return false;
                }
        );
        SurveyService surveyService = new SurveyService(repo, null, null, null);

        assertFalse(surveyService.isDuplicateSociety("", "Zone A", "Ward 1", "EW1", "Beat 1", null));
        assertFalse(surveyService.isDuplicateSociety("Sun City", "", "Ward 1", "EW1", "Beat 1", null));
        assertFalse(repoCalled.get());
    }
}
