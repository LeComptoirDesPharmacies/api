#!/usr/bin/env zx

import Mustache from 'mustache'

const projectDir = path.join(__dirname, '..')

if (process.cwd() !== projectDir) {
    console.log(chalk.red("Please run this script from its project root !"))
    await $`exit 1`
}

const codegenFile = path.join(projectDir, 'node_modules', '@lcdp', 'react-rest-client-codegen', 'target', 'react-rest-client-codegen.jar')
if (!await fs.pathExists(codegenFile)) {
    console.log(chalk.red("json-codegen cannot be found !"))
    await $`exit 1`
}

const generatorFile = path.join(projectDir, 'node_modules', '@lcdp', 'node-openapi-generator-cli', 'bin', 'node-openapi-generator')
if (!await fs.pathExists(generatorFile)) {
    console.log(chalk.red("node-generator-cli cannot be found !"))
    await $`exit 1`
}

const schemaDir = path.join(projectDir, 'rest')
const schemaFiles = await glob([ path.posix.join(schemaDir, '*.yaml'), `!${path.posix.join(schemaDir, 'common.yaml')}` ])

const outputDir = path.join(projectDir, 'react_build')
await fs.emptyDir(outputDir)

console.log(chalk.yellow(`Generation started ⏳ (${schemaFiles.length} schemas)`))

const schemas = await schemaFiles.reduce(async (acc, schemaFile) => {
    const result = await acc;
    const schema = path.basename(schemaFile, '.yaml')
    const outputFile = path.join(outputDir, schema)
    console.log(chalk.blue(`Generating ${schema}...`))
    try {
        await quiet($`node-openapi-generator ${codegenFile} generate --generator-name react-rest-client --input-spec ${schemaFile} --output ${outputFile} --additional-properties=npmName=${schema},typescriptThreePlus=true,supportsES6=true,modelPropertyNaming=original,snapshot=false,npmVersion=1.0.0`)
        await within(async () => {
            $.verbose = false;
            const generatedDir = path.join(outputDir, schema)
            cd(generatedDir)
            // Needed for having right TypeScript folder in dist
            await quiet($`echo "export * from './src';" > index.ts`)
        })
    } catch (e) {
        console.log(chalk.red(e.toString()))
        console.log(chalk.red(`Could not generate ${schema}, skipping it.`))
        return Promise.resolve(result)
    }
    return Promise.resolve([ ...result, schema ])
}, Promise.resolve([]))

console.log(chalk.yellow(`Generation done ✨ (${schemas.length} schemas)`))

console.log(chalk.yellow('Building started ⏳'))

const templateDir = path.join(projectDir, 'scripts')
await fs.copyFile(path.join(templateDir, 'tsconfig.json'), path.join(outputDir, 'tsconfig.json'))

// Render package.json using Mustache template
const templateFile = path.join(templateDir, 'package.json.mustache')
const template = await fs.readFile(templateFile, 'utf8')
const packageJsonFile = path.join(projectDir, 'package.json')
const packageJson = await fs.readJSON(packageJsonFile)
const outputFile = path.join(outputDir, 'package.json')

const rendered = Mustache.render(template, {
    version: packageJson.version,
})

await fs.writeFile(outputFile, rendered)
await within(async () => {
    $.verbose = false;
    cd(outputDir)
    $.verbose = true;
    // Compile TypeScript
    await quiet($`npm run build`)
    // Mark dist directory as src folder
    await fs.copyFile(path.join(outputDir, 'package.json'), path.join(outputDir, 'dist', 'package.json'))
})

console.log(chalk.yellow('Building done ✨'))
