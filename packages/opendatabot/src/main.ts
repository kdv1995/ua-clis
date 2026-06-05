#!/usr/bin/env node
import 'reflect-metadata';
import { runCli } from '@ua-cli/core';
import { AppModule } from './app.module';

void runCli(AppModule, { cliName: 'ua-opendatabot', version: '0.1.0' });
