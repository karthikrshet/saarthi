# Run Saarthi without installing Node locally:
#   docker build -t saarthi -f docker/Dockerfile .
#   docker run --rm -v "$PWD:/work" saarthi install --profile standard --target claude
#   docker run --rm -v "$PWD:/work" saarthi scan --fail-on high
FROM node:22-slim
WORKDIR /opt/saarthi
COPY package.json LICENSE README.md ./
COPY bin ./bin
COPY src ./src
COPY agents ./agents
COPY skills ./skills
COPY commands ./commands
COPY rules ./rules
COPY hooks ./hooks
COPY mcp-configs ./mcp-configs
COPY manifests ./manifests
COPY schemas ./schemas
COPY evals ./evals
RUN ln -s /opt/saarthi/bin/saarthi.js /usr/local/bin/saarthi
USER node
WORKDIR /work
ENTRYPOINT ["saarthi"]
CMD ["--help"]
