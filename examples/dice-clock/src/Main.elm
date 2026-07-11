module Main exposing (main)

{-| 第11章: 副作用とCmd。

乱数(Random)と現在時刻(Task + Time)は純粋関数では扱えないので、
「やってほしいこと」をCmdとしてランタイムに依頼し、
結果をMsgで受け取る。

-}

import Browser
import Html exposing (Html, button, div, h1, p, span, text)
import Html.Attributes exposing (class)
import Html.Events exposing (onClick)
import Random
import Task
import Time



-- MODEL


type alias Model =
    { dice : Maybe ( Int, Int )
    , zone : Time.Zone
    , checkedAt : Maybe Time.Posix
    }


init : () -> ( Model, Cmd Msg )
init _ =
    ( { dice = Nothing
      , zone = Time.utc
      , checkedAt = Nothing
      }
    , Task.perform GotZone Time.here
    )



-- UPDATE


type Msg
    = RollRequested
    | GotDice ( Int, Int )
    | TimeRequested
    | GotZone Time.Zone
    | GotTime Time.Posix


diceGenerator : Random.Generator ( Int, Int )
diceGenerator =
    Random.pair (Random.int 1 6) (Random.int 1 6)


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        RollRequested ->
            ( model, Random.generate GotDice diceGenerator )

        GotDice pair ->
            ( { model | dice = Just pair }, Cmd.none )

        TimeRequested ->
            ( model, Task.perform GotTime Time.now )

        GotZone zone ->
            ( { model | zone = zone }, Cmd.none )

        GotTime posix ->
            ( { model | checkedAt = Just posix }, Cmd.none )



-- VIEW


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "サイコロと時刻" ]
        , button [ class "btn btn--primary", onClick RollRequested ]
            [ text "サイコロを振る" ]
        , viewDice model.dice
        , button [ class "btn", onClick TimeRequested ]
            [ text "現在時刻を取る" ]
        , viewTime model
        ]


viewDice : Maybe ( Int, Int ) -> Html Msg
viewDice dice =
    case dice of
        Nothing ->
            p [ class "muted" ] [ text "まだ振っていません" ]

        Just ( first, second ) ->
            div [ class "row" ]
                [ span [ class "die" ] [ text (String.fromInt first) ]
                , span [ class "die" ] [ text (String.fromInt second) ]
                ]


viewTime : Model -> Html Msg
viewTime model =
    case model.checkedAt of
        Nothing ->
            p [ class "muted" ] [ text "まだ時刻を取っていません" ]

        Just posix ->
            let
                pad =
                    String.fromInt >> String.padLeft 2 '0'
            in
            p [ class "clock" ]
                [ text
                    (pad (Time.toHour model.zone posix)
                        ++ ":"
                        ++ pad (Time.toMinute model.zone posix)
                        ++ ":"
                        ++ pad (Time.toSecond model.zone posix)
                    )
                ]



-- MAIN


main : Program () Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }
