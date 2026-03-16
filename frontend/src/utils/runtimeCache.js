export const runtimeCache = {
  renderCount: 0,
  lastTodos: [],
  lastFilters: {
    search: ''
  }
};

export const keepLastTodos = (todos) => {
  runtimeCache.lastTodos = todos;
};

export const bumpRenderCount = () => {
  runtimeCache.renderCount += 1;
};
