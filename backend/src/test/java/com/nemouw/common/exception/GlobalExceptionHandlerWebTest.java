package com.nemouw.common.exception;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.access.AccessDeniedException;
import java.util.stream.Stream;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.ParameterizedTest;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import com.nemouw.common.web.TraceIdFilter;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.StringHttpMessageConverter;
import org.springframework.http.converter.json.JacksonJsonHttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;
import java.util.UUID;

import static com.nemouw.support.Fixtures.USER_ID;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The handler against Spring's real exceptions, with the same snake_case JSON setting as production. */
class GlobalExceptionHandlerWebTest {

    private MockMvc mvc;

    @RestController
    @RequestMapping("/probe")
    static class ProbeController {

        record Item(@NotBlank String displayName, @Size(max = 5) String code) {
        }

        @PostMapping("/items")
        String create(@Valid @RequestBody Item item) {
            return "ok";
        }

        @GetMapping("/items/{id}")
        String find(@PathVariable UUID id) {
            return id.toString();
        }

        @GetMapping("/forbidden")
        void forbidden() {
            throw Errors.forbidden();
        }

        @GetMapping("/invalid")
        void invalid() {
            throw new ValidationException(List.of(FieldErrors.required("email")));
        }

        @GetMapping("/limited")
        void limited() {
            throw Errors.tooManyRequests(30);
        }

        @GetMapping("/oversized")
        void oversized() {
            throw new MaxUploadSizeExceededException(1024);
        }

        @GetMapping("/boom")
        void boom() {
            throw new IllegalStateException("jdbc:postgresql://db password=secret");
        }
    }

    @BeforeEach
    void setUp() {
        JsonMapper mapper = JsonMapper.builder()
                .propertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE)
                .build();
        mvc = MockMvcBuilders.standaloneSetup(new ProbeController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(new StringHttpMessageConverter(), new JacksonJsonHttpMessageConverter(mapper))
                .addFilters(new TraceIdFilter())
                .build();
    }

    private ResultActions postItem(String json) throws Exception {
        return mvc.perform(post("/probe/items").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void shouldAnswerApiErrorWithStatusAndCode() throws Exception {
        mvc.perform(get("/probe/forbidden"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void shouldListFieldErrors() throws Exception {
        mvc.perform(get("/probe/invalid"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors[0].field").value("email"))
                .andExpect(jsonPath("$.errors[0].code").value("REQUIRED"));
    }

    @Test
    void shouldSendRetryAfterHeader() throws Exception {
        mvc.perform(get("/probe/limited"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string("Retry-After", "30"));
    }

    @Test
    void shouldRejectEmptyBody() throws Exception {
        mvc.perform(post("/probe/items").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MALFORMED_JSON"))
                .andExpect(jsonPath("$.message").value("Request body is required"));
    }

    @Test
    void shouldRejectBrokenJson() throws Exception {
        postItem("{\"display_name\": ")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MALFORMED_JSON"))
                .andExpect(jsonPath("$.message").value("Request body is not valid JSON"));
    }

    @Test
    void shouldReportFailedConstraintsInSnakeCase() throws Exception {
        postItem("{\"display_name\":\"  \",\"code\":\"toolong\"}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors[*].field", containsInAnyOrder("display_name", "code")))
                .andExpect(jsonPath("$.errors[?(@.field == 'display_name')].code", contains("REQUIRED")))
                .andExpect(jsonPath("$.errors[?(@.field == 'code')].code", contains("INVALID_FORMAT")));
    }

    @Test
    void shouldNameInvalidPathVariable() throws Exception {
        mvc.perform(get("/probe/items/not-a-uuid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value("Invalid value for 'id'"));
    }

    @Test
    void shouldAnswer405WithAllowHeader() throws Exception {
        mvc.perform(post("/probe/items/" + USER_ID))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Allow", containsString("GET")))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));
    }

    @Test
    void shouldHideInternalErrorMessage() throws Exception {
        mvc.perform(get("/probe/boom"))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.message").value("Something went wrong"))
                .andExpect(content().string(not(containsString("secret"))));
    }

    @Test
    void shouldIncludeTraceId() throws Exception {
        ResultActions result = mvc.perform(get("/probe/boom"));
        String header = result.andReturn().getResponse().getHeader(TraceIdFilter.HEADER);

        assertThat(header).isNotBlank();
        result.andExpect(jsonPath("$.trace_id").value(header));
    }

    @Test
    void shouldAnswer413ForOversizedUpload() throws Exception {
        mvc.perform(get("/probe/oversized"))
                .andExpect(status().isContentTooLarge())
                .andExpect(jsonPath("$.code").value("FILE_TOO_LARGE"));
    }

    static Stream<Exception> securityExceptions() {
        return Stream.of(new BadCredentialsException("bad"), new AccessDeniedException("denied"));
    }

    /** Spring Security answers these with 401 and 403. */
    @ParameterizedTest
    @MethodSource("securityExceptions")
    void shouldLeaveSecurityExceptionsToSpringSecurity(Exception exception) {
        Throwable thrown = catchThrowable(() -> new GlobalExceptionHandler().handleUnexpected(exception));

        assertThat(thrown).isSameAs(exception);
    }
}
