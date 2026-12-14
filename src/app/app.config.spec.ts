import { TestBed } from '@angular/core/testing';
import { appConfig } from './app.config';
import { AiService } from './core/ai/ai.service';
import { MockAiService } from './core/ai/mock-ai.service';

describe('appConfig', () => {
  it('serves the mock when a component asks for AiService', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });

    expect(TestBed.inject(AiService)).toBeInstanceOf(MockAiService);
  });
});
