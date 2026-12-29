package com.nemouw;

import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/** Needs a PostgreSQL database and the env vars, so it is not part of the unit test run. */
@Tag("integration")
@SpringBootTest(properties = "app.scheduling.enabled=false")
class NemouwBackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
