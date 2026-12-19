// Parsed by Oxlint, never executed. Only the first five calls should be reported.
Reflect[`get`]({}, "x");
Reflect[`apply`](fn, null, []);
vi[`mock`]("x");
vi[`doMock`]("x");
jest[`unstable_mockModule`]("x");
Reflect[`get${suffix}`]({}, "x");
vi[`mock${suffix}`]("x");
Reflect[`has`]({}, "x");
export function local(Reflect, vi) {
  Reflect[`get`]({}, "x");
  vi[`mock`]("x");
}
