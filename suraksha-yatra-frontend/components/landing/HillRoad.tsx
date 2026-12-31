// Why the project exists.
export function HillRoad() {
  return (
    <section data-scene="haze" className="bg-ground py-20 lg:py-32">
      <div className="mx-auto grid max-w-[120rem] items-end gap-x-16 gap-y-6 px-5 sm:px-10 lg:grid-cols-[1.5fr_1fr] xl:px-[max(2.5rem,4.5vw)]">
        <h2 className="headline text-[clamp(3rem,13vw,5rem)] lg:text-[clamp(4.5rem,7.4vw,8.5rem)]">
          A hill road rarely has a second way around
        </h2>
        <p className="max-w-md text-soft lg:pb-2 lg:text-xl lg:leading-normal">
          Rain, rockfall or a stalled truck can close it. The most useful moment to hear about it is
          before you leave, not at the back of the queue.
        </p>
      </div>
    </section>
  );
}
