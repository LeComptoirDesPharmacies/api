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

const schemas = await schemaFiles.reduce(async (acc, schemaFile) => {
    const result = await acc;
    const schema = path.basename(schemaFile, '.yaml')
    const outputFile = path.join(outputDir, schema)
    console.log(chalk.blue(`Generating ${schema}...`))
    try {
        await quiet($`node-openapi-generator ${codegenFile} generate --generator-name react-rest-client --input-spec ${schemaFile} --output ${outputFile} --additional-properties=npmName=${schema},typescriptThreePlus=true,supportsES6=false,modelPropertyNaming=original,snapshot=false,npmVersion=1.0.0`)
        await within(async () => {
            $.verbose = false;
            const generatedDir = path.join(outputDir, schema)
            cd(generatedDir)
            await quiet($`npm run build`)
        })
    } catch (e) {
        console.log(chalk.red(e.toString()))
        console.log(chalk.red(`Could not generate ${schema}, skipping it.`))
        return Promise.resolve(result)
    }
    return Promise.resolve([ ...result, schema ])
}, Promise.resolve([]))

console.log(chalk.yellow('Generation done ✨'))

const templateFile = path.join(projectDir, 'scripts', 'package.json.mustache')
const template = await fs.readFile(templateFile, 'utf8')
const packageJsonFile = path.join(projectDir, 'package.json')
const packageJson = await fs.readJSON(packageJsonFile)
const outputFile = path.join(outputDir, 'package.json')

const rendered = Mustache.render(template, {
    version: packageJson.version,
    records: schemas.map((schema, index) => ({
        schema,
        last: index === (schemas.length - 1)
    }))
})

await fs.writeFile(outputFile, rendered)
console.log(chalk.yellow('Templating done ✨'))
