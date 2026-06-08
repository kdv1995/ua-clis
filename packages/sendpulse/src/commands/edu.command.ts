import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface RawOption {
  raw?: boolean;
}

@Command({ name: 'edu-schools', description: 'List schools (GET /edu/public/v1/schools).' })
export class EduSchoolsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.eduSchools(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'edu-courses', description: 'List courses (GET /edu/public/v1/courses).' })
export class EduCoursesCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.eduCourses(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'edu-course-tariffs',
  description: 'List tariffs for a course (GET /edu/public/v1/courses/{courseId}/tariffs).',
  arguments: '<courseId>',
})
export class EduCourseTariffsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [courseId] = params;
    if (!courseId) throw new ConfigError('<courseId> is required.');
    this.out.print(await this.api.eduCourseTariffs(courseId), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'edu-groups',
  description: 'List student groups for a course (GET /edu/public/v1/groups/{courseId}).',
  arguments: '<courseId>',
})
export class EduGroupsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [courseId] = params;
    if (!courseId) throw new ConfigError('<courseId> is required.');
    this.out.print(await this.api.eduGroups(courseId), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'edu-tags', description: 'List student tags (GET /edu/public/v1/tags).' })
export class EduTagsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.eduTags(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface EduStudentsOptions extends RawOption {
  filter?: string;
}

@Command({
  name: 'edu-students',
  description:
    'List students on a course (POST /edu/public/v1/students/by-course/{courseId}). Use --filter.',
  arguments: '<courseId>',
})
export class EduStudentsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: EduStudentsOptions): Promise<void> {
    const [courseId] = params;
    if (!courseId) throw new ConfigError('<courseId> is required.');
    const body = o.filter ? parseJson<Record<string, unknown>>(o.filter, '--filter') : {};
    this.out.print(await this.api.eduStudentsByCourse(courseId, body), { raw: o.raw });
  }
  @Option({ flags: '--filter <json>', description: 'JSON body for filters/pagination' })
  parseFilter(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
