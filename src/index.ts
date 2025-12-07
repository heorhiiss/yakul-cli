import "reflect-metadata";
import { Bootstrap } from "./bootstrap";

const args = process.argv.slice(2);

Bootstrap.initialize(...args);
